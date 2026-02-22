import { Dispatch, SetStateAction, useCallback, useContext } from 'react';
import {
  AppointmentFormValues,
  IVerification,
} from '@/pages/Calendar/components/AppointmentDialog/types';
import { CalendarAppointment } from '@/pages/Calendar/eventTypes';
import {
  buildAppointmentPayloadByType,
  DirtyFields,
  getAppointmentType,
  getDurationHHMM,
  mergeDateAndTime,
} from '@/pages/Calendar/components/AppointmentDialog/utils';
import { getRruleObject } from '@/pages/Calendar/utils/recurringAppointments.utils';
import { getColorFromId } from '@/pages/Calendar/utils/color.utils';
import { formatTimeLabel } from '@/pages/Calendar/adapters/FullCalendarAdapter';
import { isAnyFieldDirty } from '@/pages/Calendar/components/AppointmentDialog/fieldConfig';
import { LayoutContext } from '@/pages/Calendar/contextProvider/LayoutProvider';
import { UseFormGetValues, UseFormTrigger } from 'react-hook-form';

interface UseAppointmentSubmitArgs {
  appointment?: CalendarAppointment;
  appointmentType: string;
  mode: 'create' | 'edit';
  selectedRecurringType?: string;

  /** react-hook-form */
  getValues: UseFormGetValues<AppointmentFormValues>;
  dirtyFields: DirtyFields<AppointmentFormValues>;
  trigger: UseFormTrigger<AppointmentFormValues>;

  /** callbacks */
  onSubmit: (
    appointmentInfo: CalendarAppointment | null,
    customFields: Record<string, unknown> | null,
    verification: IVerification | null,
    isCustomFieldsDirty: boolean,
    isVerificationDirty: boolean,
    billing: AppointmentFormValues['billing'] | null,
  ) => void;

  setActiveTab: (tab: string) => void;

  /** recurring edit */
  setPendingValues: Dispatch<
    SetStateAction<{
      appointmentInfo: CalendarAppointment | null;
      customFields: Record<string, unknown> | null;
      isCustomFieldsDirty: boolean;
      verficationPayload: IVerification | null;
      isVerificationDirty: boolean;
      billing: AppointmentFormValues['billing'] | null;
    } | null>
  >;

  setIsEditRtypeDialogOpen: Dispatch<SetStateAction<boolean>>;
}

const useAppointmentSubmit = ({
  appointment,
  appointmentType,
  mode,
  selectedRecurringType,
  getValues,
  dirtyFields,
  trigger,
  onSubmit,
  setActiveTab,
  setPendingValues,
  setIsEditRtypeDialogOpen,
}: UseAppointmentSubmitArgs): (() => Promise<void>) => {
  const { selectedOrganization } = useContext(LayoutContext);

  const { appointmentInfo, verification } = getValues();

  const isBreakTime = appointmentType === 'Break Time';

  const validateVerification = useCallback(async (): Promise<boolean> => {
    const isStaffDirty = !!dirtyFields?.verification?.staffVerifications;
    const isClientDirty = !!dirtyFields?.verification?.clientVerifications;

    let isValid = false;

    if (isStaffDirty && isClientDirty) {
      isValid = await trigger('verification', { shouldFocus: true });
    } else if (isStaffDirty) {
      isValid = await trigger('verification.staffVerifications', {
        shouldFocus: true,
      });
    } else if (isClientDirty) {
      isValid = await trigger('verification.clientVerifications', {
        shouldFocus: true,
      });
    }

    return isValid;
  }, [dirtyFields?.verification]);

  const prepareVerificationPayload = useCallback(() => {
    const isStaffDirty = !!dirtyFields?.verification?.staffVerifications;
    const isClientDirty = !!dirtyFields?.verification?.clientVerifications;
    const isVerificationDirty = isStaffDirty || isClientDirty;

    // 🛑 Step 1: Validate only if verification is dirty
    if (!isVerificationDirty) return false;

    // 🧩 Step 2: Prepare payload based on which section is dirty
    if (verification && appointment?.appointmentId) {
      let staffDetails = [];
      let clientDetails = [];

      if (isStaffDirty) {
        staffDetails = verification.staffVerifications.map((staff) => {
          const startDateTime = mergeDateAndTime(
            new Date(appointmentInfo.startDate),
            new Date(staff.startTime),
          );
          const endDateTime = mergeDateAndTime(
            new Date(appointmentInfo.startDate),
            new Date(staff.endTime),
          );

          return {
            staffId: staff.staffId,
            fromTime: startDateTime,
            endTime: endDateTime,
            earningCodeId: staff.earningCode,
            signature: staff?.signature || '',
            isCompleted: !!staff?.isCompleted,
            location: staff?.location || { latitude: 0, longitude: 0 },
            staffverificationid: staff.staffverificationid,
          };
        });
      }

      // ✅ Client payload only if client section was dirty
      if (isClientDirty) {
        clientDetails = verification.clientVerifications.map((client) => ({
          clientId: client.clientId,
          clientverificationid: client.clientverificationid,
          signature: client.signature,
        }));
      }
      const verificationPayloadObj: {
        appointmentId: string;
        organizationId: string;
        staffDetails?: Array<{
          staffId: string;
          fromTime: Date;
          endTime: Date;
          earningCodeId: string;
          signature: string;
          isCompleted: boolean;
          location: { latitude: number; longitude: number };
          staffverificationid: string;
        }>;
        clientDetails?: Array<{
          clientId: string;
          clientverificationid: string;
          signature: string;
        }>;
      } = {
        appointmentId: appointment.appointmentId,
        organizationId: appointment.organizationId,
      };
      if (isStaffDirty) {
        verificationPayloadObj.staffDetails = staffDetails;
      }
      if (isClientDirty) {
        verificationPayloadObj.clientDetails = clientDetails;
      }
      return verificationPayloadObj;
    }
  }, [dirtyFields.verification, appointment]);

  return useCallback(async (): Promise<void> => {
    // Reading the latest form values at submit time
    const { appointmentInfo, customFields, billing } = getValues();

    
      const isValidAppointmentInfo = await trigger('appointmentInfo', {
        shouldFocus: true,
      });

      // If validation fails (e.g., notes required), stay on the tab and stop submit
      if (!isValidAppointmentInfo) {
        setActiveTab('appointmentInfo');
        return;
      }

    const isAppointmentInfoDirty = isAnyFieldDirty(dirtyFields.appointmentInfo);
    const isCustomFieldsDirty = isAnyFieldDirty(dirtyFields.customFields);
    const isVerificationDirty = isAnyFieldDirty(dirtyFields.verification);
    const isBillingDirty = isAnyFieldDirty(dirtyFields.billing);

    let verificationPayload: IVerification | null = null;

    if (isVerificationDirty) {
      const isVerificationValid = await validateVerification();
      if (!isVerificationValid) {
        setActiveTab('verification');
        return;
      }
      verificationPayload = prepareVerificationPayload() || null;
    }

    // --- Appointment Info Tab Submission ---
    if (appointmentInfo && isAppointmentInfoDirty) {
      const selectedStaffArr = appointmentInfo.staffName || [];
      const selectedClientArr = appointmentInfo.client || [];

      const staffIds = selectedStaffArr.map((s) => s.id);
      const clientIds = selectedClientArr.map((c) => c.id);

      const startDateTime = mergeDateAndTime(
        new Date(appointmentInfo.startDate),
        new Date(appointmentInfo.startTime),
      );
      const endDateTime = mergeDateAndTime(
        new Date(appointmentInfo.startDate),
        new Date(appointmentInfo.endTime),
      );

      let rruleObject;
      if (appointmentInfo.isRecurring) {
        rruleObject = getRruleObject({
          ...appointmentInfo,
          startDateTime: new Date(startDateTime),
        });
      }

      const hasClient = selectedClientArr.length > 0;
      const hasService = !!appointmentInfo?.service;
      const hasAuthorization =
        (appointmentInfo?.clientAuthorizationIds?.length ?? 0) > 0;

      let appointmentTypeFromCS = appointmentType;

      // ✅ FORCE Service when required fields exist
      if (hasClient && hasService && hasAuthorization) {
        appointmentTypeFromCS = 'Service';
      } else {
        appointmentTypeFromCS =
          getAppointmentType(
            appointment,
            selectedStaffArr,
            selectedClientArr,
            appointmentType,
          ) ??
          appointmentType ??
          'Non-Service';
      }
      let isAbaHr = null;
      let isSubstitute = null;
      let isFaceToFace = null;
      const clientCount = appointmentInfo.client?.length ?? 0;

      // ABA Hr should be allowed when NO clients (Non-Service)
      isAbaHr = clientCount === 0 ? (appointmentInfo.isAbaHr ?? false) : null;
      // Only Service type should use UI values
      if (appointmentTypeFromCS === 'Service') {
        isSubstitute =
          clientCount > 0 ? (appointmentInfo.isSubstitute ?? false) : null;

        isFaceToFace =
          clientCount > 0 ? (appointmentInfo.isFaceToFace ?? false) : null;
      }

      const basePayload: CalendarAppointment = {
        title: appointmentInfo.title,
        appointmentType: appointmentTypeFromCS,
        startDateTime,
        endDateTime,
        organizationId: selectedOrganization,
        isActive: true,
        statusId: appointmentInfo?.status?.length
          ? appointmentInfo.status
          : null,
        notes: appointmentInfo.notes,
        isAbaHr,
        isSubstitute,
        isFaceToFace,
        isCancel:
          appointment?.statusId !== appointmentInfo?.status
            ? false
            : appointment?.isCancel || false,
      };
      const finalPayload = buildAppointmentPayloadByType(
        appointmentType,
        basePayload,
        appointmentInfo,
      );

      // Build base form data
      const formData: CalendarAppointment = {
        title: appointmentInfo.title,
        appointmentType: appointmentTypeFromCS,
        startDateTime,
        endDateTime,
        staffIds,
        staffs: selectedStaffArr,
        organizationId: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
        isActive: true,
        notes: appointmentInfo.notes,
        isAbaHr,
        isSubstitute,
        isFaceToFace,
      };

      // Add client-specific fields only for Service appointments
      if (!isBreakTime) {
        formData.clientIds = clientIds;
        formData.clients = selectedClientArr;
        formData.serviceId = appointmentInfo?.service?.length
          ? appointmentInfo?.service
          : null;
        formData.statusId = appointmentInfo?.status?.length
          ? appointmentInfo.status
          : null;
        formData.clientAuthorizationIds =
          appointmentInfo.clientAuthorizationIds;
      }

      // Add recurrence data if applicable
      if (rruleObject) {
        finalPayload.rrule = rruleObject;
        finalPayload.duration = getDurationHHMM(startDateTime, endDateTime);
        finalPayload.extendedProps = {
          appointmentType: appointmentTypeFromCS,
          staffName: selectedStaffArr.map((s) => s.staffName).join(', '),
          ...(!isBreakTime && {
            clientName: selectedClientArr.map((c) => c.clientName).join(', '),
          }),
          borderColor: getColorFromId(staffIds[0] ?? clientIds[0] ?? 'randomId')
            ?.border,
          timeLabel: formatTimeLabel(startDateTime, endDateTime),
        };
      }

      const formIsRecurringEdit =
        mode === 'edit' && appointment?.appointmentmetadataid?.length;

      if (formIsRecurringEdit && !selectedRecurringType) {
        setPendingValues({
          appointmentInfo: finalPayload,
          customFields,
          verificationPayload,
          isCustomFieldsDirty,
          isVerificationDirty,
          billing,
        });
        setIsEditRtypeDialogOpen(true);
        return;
      }
      onSubmit(
        finalPayload,
        customFields,
        verificationPayload,
        isCustomFieldsDirty,
        isVerificationDirty,
        billing,
      );
    } else if (isCustomFieldsDirty) {
      onSubmit(
        null,
        customFields,
        verificationPayload,
        isCustomFieldsDirty,
        isVerificationDirty,
        billing,
      );
    } else if (isVerificationDirty) {
      onSubmit(
        null,
        null,
        verificationPayload,
        isCustomFieldsDirty,
        isVerificationDirty,
        billing,
      );
    } else if (isBillingDirty) {
      // Billing-only edits: trigger submit with billing payload
      onSubmit(null, null, null, false, false, billing);
    }
  }, [
    appointment,
    appointmentType,
    mode,
    selectedRecurringType,
    isBreakTime,
    selectedOrganization,
    onSubmit,
    prepareVerificationPayload,
    validateVerification,
    setActiveTab,
    setPendingValues,
    setIsEditRtypeDialogOpen,
    getValues,
  ]);
};

export default useAppointmentSubmit;
