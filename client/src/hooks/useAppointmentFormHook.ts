/* eslint-disable max-lines-per-function */
import { formatTimeLabel } from '@/pages/Calendar/adapters/FullCalendarAdapter';
import {
  RecurringRuleObject,
  UseAppointmentFormHookReturn,
} from '@/pages/Calendar/appointmentTypes';
import { AppointmentFormValues } from '@/pages/Calendar/components/AppointmentDialog/types';
import {
  getAppointmentInitialValue,
  getDurationHHMM,
  mergeDateAndTime,
} from '@/pages/Calendar/components/AppointmentDialog/utils';
import { CRMContext } from '@/pages/Calendar/contextProvider/CrmProvider';
import { CalendarAppointment } from '@/pages/Calendar/eventTypes';
import { getColorFromId } from '@/pages/Calendar/utils/color.utils';
import { getRruleObject } from '@/pages/Calendar/utils/recurringAppointments.utils';
import { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import UseFieldsConfigHook from './UseFieldsConfigHook';
import { schedulerSchema } from '@/pages/Calendar/components/AppointmentDialog/schema';

interface IuseAppointmentFormHookProps {
  appointment?: CalendarAppointment;
  handleFromSubmit?: (data: CalendarAppointment) => void;
  isCancelAppointment?: boolean;
}

const useAppointmentFormHook = ({
  appointment,
  handleFromSubmit,
  isCancelAppointment,
}: IuseAppointmentFormHookProps): UseAppointmentFormHookReturn => {
  const [showRecurringSummary, setShowRecurringSummary] =
    useState<boolean>(false);
  const [recurringDialog, setRecurringDialog] = useState<boolean>(false);
  const [prevRrruleObj, setPrevRrruleObj] = useState<RecurringRuleObject>({});
  const [isCancelingAppointment, setIsCancelingAppointment] = useState<boolean>(
    isCancelAppointment ?? false,
  );
  const [isDirty, setIsDirty] = useState<boolean>(false);

  const fields = UseFieldsConfigHook({
    isCancelAppointment: isCancelingAppointment,
  });

  const { staff, clients, services, statusType } = useContext(CRMContext);

  const defaultValues = useMemo(
    () => getAppointmentInitialValue(appointment),
    [appointment],
  );

  const methods = useForm<AppointmentFormValues>({
    defaultValues: defaultValues as AppointmentFormValues,
    resolver: yupResolver(schedulerSchema), //yupResolver(createDynamicSchema(fields)),
    mode: 'onBlur',
  });

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isDirty: fieldIsDirty },
    setValue,
    trigger,
    getValues,
    resetField,
  } = methods;

  const startTime = watch('startTime') as Date;
  const endTime = watch('endTime') as Date;
  const isRepeat = watch('isRecurring') as boolean;

  const clientOptions = useMemo(() => {
    const allClients = [
      ...(appointment?.clients?.length ? [...appointment?.clients] : []),
      ...(clients?.clients || []),
    ];

    const uniqueClients = Array.from(
      new Map(allClients.map((client) => [client.clientId, client])).values(),
    );

    return uniqueClients.map((client) => ({
      value: client.clientId,
      label: client.clientName,
    }));
  }, [clients, appointment?.clients]);

  const staffOptions = useMemo(() => {
    const allStaff = [
      ...(appointment?.staffs?.length ? [...appointment?.staffs] : []),
      ...(staff.staffs || []),
    ];

    return Array.from(
      new Map(allStaff.map((staff) => [staff.staffId, staff])).values(),
    ).map((staff) => ({
      value: staff.staffId,
      label: staff.staffName,
    }));
  }, [staff.staffs, appointment?.staffs]);

  const serviceOptions = useMemo(
    () =>
      services.map((service) => ({
        value: service.serviceId,
        label: service.serviceName,
      })),
    [services],
  );

  const statusOptions = useMemo(
    () =>
      statusType.map((status) => ({
        value: status.statusId,
        label: status.statusName,
      })),
    [statusType],
  );

  const onFormSubmit = useCallback(
    (values: AppointmentFormValues) => {
      const selectedStaffArr = values.staffName || [];
      const selectedClientArr = values.client || [];

      const staffIds = selectedStaffArr.map((s) => s.id);
      const clientIds = selectedClientArr.map((c) => c.id);

      const { border } = getColorFromId(
        staffIds[0] ?? clientIds[0] ?? 'randomId',
      );

      const startDateTime = mergeDateAndTime(
        values.startDate,
        values.startTime,
      );
      const endDateTime = mergeDateAndTime(values.startDate, values.endTime);

      let rruleObject;
      if (values.isRecurring) {
        rruleObject = getRruleObject({ ...values, startDateTime });
      }

      const formData: CalendarAppointment = {
        title: values.title,
        appointmentType: 'Appointment',
        serviceId: values?.service?.length ? values?.service : null,
        statusId: values?.status?.length ? values.status : null,
        startDateTime,
        endDateTime,
        clientIds,
        staffIds,
        staffs: selectedStaffArr,
        clients: selectedClientArr,
        location: values.location,
        isActive: true,
        notes: values.notes,
        ...(rruleObject && {
          rrule: rruleObject,
          duration: getDurationHHMM(startTime, endTime),
          extendedProps: {
            appointmentType: 'Appointment',
            staffName: selectedStaffArr.map((s) => s.staffName).join(', '),
            clientName: selectedClientArr.map((c) => c.clientName).join(', '),
            borderColor: border,
            timeLabel: formatTimeLabel(startDateTime, endDateTime),
          },
        }),
      };

      handleFromSubmit(formData);
    },
    [handleFromSubmit, startTime, endTime],
  );

  const handleRecurringDone = async (): Promise<void> => {
    // Get current form values
    const formValues = getValues();
    const { isRecurring, recurrenceFrequency } = formValues;

    // Define validation rules based on recurrence type
    const fieldsToValidate: (keyof AppointmentFormValues)[] = ['isRecurring'];

    if (isRecurring) {
      fieldsToValidate.push(
        'recurrenceFrequency',
        'recurrenceInterval',
        'endCondition',
        'startDateTime',
      );

      // Weekly specific validations
      if (recurrenceFrequency === 'weekly') {
        fieldsToValidate.push('recurrenceDays');
      }

      // Monthly specific validations
      if (recurrenceFrequency === 'monthly') {
        fieldsToValidate.push('monthlyOption');
        if (formValues.monthlyOption === 'day') {
          fieldsToValidate.push('bymonthday');
        } else if (formValues.monthlyOption === 'weekday') {
          fieldsToValidate.push('bysetpos', 'byweekday');
        }
      }

      // End condition validations
      if (formValues.endCondition === 'until') {
        fieldsToValidate.push('recurrenceEndDate');
      } else if (formValues.endCondition === 'count') {
        fieldsToValidate.push('recurrenceCount');
      }
    }

    // Trigger validation for relevant fields
    const isValid = await trigger(fieldsToValidate);
    const rrObject = {};

    if (isValid) {
      try {
        fieldsToValidate.forEach((field) => {
          const value = getValues(field);
          rrObject[field] = value;
        });

        setRecurringDialog(false);
        setShowRecurringSummary(true);
        setPrevRrruleObj(rrObject);
      } catch (error) {
        console.error('Error generating recurrence rule:', error);
      }
    } else {
      console.error('Validation failed for recurrence settings');
    }
  };

  const handleOnchangeRepeat = (): void => {
    if (!isRepeat) {
      setRecurringDialog((r) => !r);
    } else {
      for (const fieldName in prevRrruleObj) {
        resetField(fieldName as keyof AppointmentFormValues);
      }
      setShowRecurringSummary(false);
    }
    setValue('isRecurring', !isRepeat);
  };

  const handleRecurringDialogClose = (): void => {
    setRecurringDialog(false);
    if (isRepeat && !showRecurringSummary) {
      setValue('isRecurring', false);
    } else {
      Object.entries(prevRrruleObj).forEach(([field, value]) => {
        setValue(field as keyof AppointmentFormValues, value as string);
      });
    }
  };

  useEffect(() => {
    setIsDirty(fieldIsDirty);
  }, [fieldIsDirty]);

  return useMemo(
    () => ({
      clientOptions,
      staffOptions,
      serviceOptions,
      statusOptions,
      onFormSubmit,
      handleRecurringDone,
      handleOnchangeRepeat,
      handleRecurringDialogClose,
      handleSubmit,
      control,
      errors,
      recurringDialog,
      setValue,
      isRepeat,
      showRecurringSummary,
      setRecurringDialog,
      staff,
      clients,
      methods,
      isCancelingAppointment,
      setIsCancelingAppointment,
      fields,
      isDirty,
    }),
    [
      clientOptions,
      staffOptions,
      serviceOptions,
      statusOptions,
      onFormSubmit,
      handleRecurringDone,
      handleOnchangeRepeat,
      handleRecurringDialogClose,
      handleSubmit,
      control,
      errors,
      recurringDialog,
      setValue,
      isRepeat,
      showRecurringSummary,
      setRecurringDialog,
      staff,
      clients,
      methods,
      isCancelingAppointment,
      setIsCancelingAppointment,
      fields,
      isDirty,
    ],
  ) as UseAppointmentFormHookReturn;
};

export default useAppointmentFormHook;
