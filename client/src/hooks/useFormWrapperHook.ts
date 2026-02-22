import {
  getAppointmentDefaultValues,
  isAnyFieldDirty,
} from '@/pages/Calendar/components/AppointmentDialog/fieldConfig';
import {
  AppointmentFormValues,
  AppointmentHookReturnType,
  IVerification,
} from '@/pages/Calendar/components/AppointmentDialog/types';
import { AppointmentsContext } from '@/pages/Calendar/contextProvider/AppointmentContextProvider';
import { CalendarAppointment } from '@/pages/Calendar/eventTypes';
import { yupResolver } from '@hookform/resolvers/yup';
import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useForm } from 'react-hook-form';
import * as Yup from 'yup';
import {
  getSchemaByAppointmentType,
  getValidationSchemas,
} from '@/pages/Calendar/components/AppointmentDialog/appointmentValidators';

import { CRMContext } from '@/pages/Calendar/contextProvider/CrmProvider';
import useAppointmentTabs from './useAppointmentTabs';
import useVerificationLoader from './useVerificationLoader';
import useAppointmentSubmit from './useAppointmentSubmit';
import { usePermissions } from '@/pages/Calendar/contextProvider/PermissionProvider';
import { Permissions } from '@/lib/permissions';

const useAppointmentHook = ({
  appointment,
  mode,
  selectedRecurringType,
  appointmentType,
  onClose,
  onSubmit,
  isCancelling,
  statusTypeEntry,
}): AppointmentHookReturnType => {
  const { getAppointmentVerificationLocal } = useContext(AppointmentsContext);
  const { getEarningCodeByStaffIdLocal } = useContext(CRMContext);

  const [activeTab, setActiveTab] = useState('appointmentInfo');
  const [isEditRtypeDialogOpen, setIsEditRtypeDialogOpen] =
    useState<boolean>(false);
  const [pendingValues, setPendingValues] = useState<{
    appointmentInfo: CalendarAppointment | null;
    customFields: Record<string, unknown> | null;
    isCustomFieldsDirty: boolean;
    verficationPayload: IVerification | null;
    isVerificationDirty: boolean;
    billing: AppointmentFormValues['billing'] | null;
  }>(null);
  const { getTabPermissionLevel } = usePermissions();

  const userId = sessionStorage.getItem('userId') || null;

  const verificationPermission = useMemo(
    () =>
      getTabPermissionLevel({
        appointment,
        userId,
        mode,
        myPermission: Permissions.VERIFICATION,
        otherPermission: Permissions.OTHER_VERIFICATION,
      }),
    [appointment, userId, mode],
  );

  const documentsPermission = useMemo(
    () =>
      getTabPermissionLevel({
        appointment,
        userId,
        mode,
        myPermission: Permissions.DOCUMENTS,
        otherPermission: Permissions.OTHER_DOCUMENTS,
      }),
    [appointment, userId, mode],
  );

  const billingPermission = useMemo(
    () =>
      getTabPermissionLevel({
        appointment,
        userId,
        mode,
        myPermission: Permissions.BILLING,
        otherPermission: Permissions.OTHER_BILLING,
      }),
    [appointment, userId, mode],
  );

  const defaultValues = useMemo(() => {
    return getAppointmentDefaultValues(appointment, appointmentType);
  }, [appointment, appointmentType]);

  // 2️⃣ Compute final schema based on mode
  const validationSchema = useMemo(() => {
    const appointmentInfoTypeSchema =
      getSchemaByAppointmentType(appointmentType);
    if (mode === 'create') {
      return Yup.object({
        appointmentInfo: appointmentInfoTypeSchema,
      });
    }

    // Edit mode → use full validation (appointmentInfo + verification)
    return getValidationSchemas(
      appointment?.appointmentType,
      statusTypeEntry?.noterequired ?? false,
      isCancelling,
    );
  }, [
    mode,
    appointment?.appointmentType,
    appointmentType,
    isCancelling,
    statusTypeEntry,
  ]);

  const formMethods = useForm<AppointmentFormValues>({
    defaultValues: defaultValues,
    resolver: yupResolver(validationSchema),
  });

  const {
    formState: { dirtyFields, errors },
    getValues,
    trigger,
    reset,
  } = formMethods;

  const staffNames = getValues('appointmentInfo.staffName');

  const verificationTabIsDisabled: boolean = useMemo(() => {
    if (mode === 'create') {
      return true;
    } else if (mode === 'edit' && staffNames?.length === 0) {
      return true;
    }
    return false;
  }, [mode, staffNames]);

  // Update billingTabIsDisabled logic
  const appointmentInfo = getValues('appointmentInfo');
  const selectedClients = appointmentInfo?.client || [];
  const selectedService = appointmentInfo?.service;
  const selectedAuthorizations = appointmentInfo?.clientAuthorizationIds || [];

  const isServiceAppointment =
    appointmentInfo?.appointmentType === 'Service' ||
    appointmentType === 'Service';

  const hasClient = selectedClients.length > 0;
  const hasService = !!selectedService;
  const hasAuthorization = selectedAuthorizations.length > 0;

  const billingTabIsDisabled: boolean = useMemo(() => {
    // Billing never applies to non-service appointments
    if (!isServiceAppointment) return true;

    // Billing needs all 3, in BOTH create & edit
    return !(hasClient && hasService && hasAuthorization);
  }, [isServiceAppointment, hasClient, hasService, hasAuthorization]);

  const tabsConfig = useAppointmentTabs({
    verificationTabIsDisabled,
    billingTabIsDisabled,
    verificationPermission,
    documentsPermission,
    billingPermission,
  });

  const handleSubmitAppointmentInfo = useAppointmentSubmit({
    appointment,
    appointmentType,
    mode,
    selectedRecurringType,
    onSubmit,
    dirtyFields,
    errors,
    trigger,
    getValues,
    setActiveTab,
    setPendingValues,
    setIsEditRtypeDialogOpen,
  });

  const { appointmentVerificationData, earningCodesMap, setEarningCodesMap } =
    useVerificationLoader({
      mode,
      appointment,
      getAppointmentVerificationLocal,
      getEarningCodeByStaffIdLocal,
    });

  const customSubmit = useCallback(async (): Promise<void> => {
    try {
      if (mode === 'create') {
        const isValidAppointmentInfo = await trigger('appointmentInfo', {
          shouldFocus: true,
        });

        if (!isValidAppointmentInfo) {
          setActiveTab('appointmentInfo');
          return; // stop here if invalid
        }
        // if (isNoAccess(Permissions.CREATE_NON_SERVICE_APPOINTMENT)) {
        //   syncErrorsToTab([
        //     {
        //       path: 'appointment.saveBtn',
        //       tab: 'appointment',
        //       message:
        //         'Access Denied! You don’t have permission to create non-service appointment. Please contact your admin.',
        //       severity: 'error',
        //     },
        //   ]);
        //   return;
        // }
        await handleSubmitAppointmentInfo();
        return;
      }

      // --- EDIT MODE ---
      const isAppointmentInfoDirty = isAnyFieldDirty(
        dirtyFields.appointmentInfo,
      );
      const isVerificationDirty = isAnyFieldDirty(dirtyFields.verification);
      const isCustomFieldsDirty = isAnyFieldDirty(dirtyFields.customFields);
      const isBillingDirty = isAnyFieldDirty(dirtyFields.billing);
      // ---- 3️⃣ If nothing is dirty, just close ----
      if (
        !isAppointmentInfoDirty &&
        !isVerificationDirty &&
        !isCustomFieldsDirty &&
        !isBillingDirty
      ) {
        onClose();
      }
      // ---- 2️⃣ If Verification tab is dirty (only for Service appointments), validate & submit it ----

      if (
        isAppointmentInfoDirty ||
        isCustomFieldsDirty ||
        isVerificationDirty ||
        isBillingDirty
      ) {
        // Custom fields are handled within handleSubmitAppointmentInfo
        await handleSubmitAppointmentInfo();
      } else {
        onClose();
      }
    } catch (error) {
      console.error(error);
    }
  }, [mode, trigger, dirtyFields, handleSubmitAppointmentInfo, onClose]);

  const initialized = useRef(false);
  useEffect(() => {
    if (!initialized.current && mode === 'edit' && appointment) {
      reset(getAppointmentDefaultValues(appointment));
      initialized.current = true;
    }
  }, [mode, appointment, reset, isCancelling]);

  return useMemo(
    () => ({
      isEditRtypeDialogOpen,
      setIsEditRtypeDialogOpen,
      pendingValues,
      setPendingValues,
      activeTab,
      setActiveTab,
      formMethods,
      customSubmit,
      verificationTabIsDisabled,
      tabsConfig,
      earningCodesMap,
      setEarningCodesMap,
      appointmentVerificationData,
    }),
    [
      isEditRtypeDialogOpen,
      pendingValues,
      activeTab,
      formMethods,
      verificationTabIsDisabled,
      tabsConfig,
      customSubmit,
      appointmentVerificationData,
      earningCodesMap,
      setEarningCodesMap,
      isCancelling,
      validationSchema,
      statusTypeEntry,
    ],
  );
};

export default useAppointmentHook;
