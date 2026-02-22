import { useCallback, useContext } from 'react';
import {
  saveAppointmentBilling,
  updateAppointmentBilling,
  AppointmentBillingResponse,
} from '@/pages/Calendar/services/billingService';
import { buildBillingPayload } from '@/pages/Calendar/components/AppointmentDialog/TabComponents/billing/utils';
import { CalendarAppointment } from '@/pages/Calendar/eventTypes';
import { EditRType } from '@/pages/Calendar/components/Scheduler/types';
import { IVerification } from '@/pages/Calendar/components/AppointmentDialog/types';
import { AppointmentsContext } from '@/pages/Calendar/contextProvider/AppointmentContextProvider';
import { LayoutContext } from '@/pages/Calendar/contextProvider/LayoutProvider';
import { showToast } from '@/pages/Calendar/utils/toastUtils';
import {
  getappointmentMetaDataPayload,
  hasMetadataChanged,
} from '@/pages/Calendar/components/AppointmentDialog/utils';
import { ErrorItem } from '@/pages/Calendar/components/AppointmentDialog/Error/types/errors';
type SyncBackendErrorsFn = (errors: ErrorItem[]) => void;

export interface UseAppointmentDialogSubmitProps {
  mode: 'create' | 'edit';
  appointment?: CalendarAppointment;
  selectedRecurringType: EditRType | null;
  saveCustomFieldsForAppointment: (
    apptId: string | undefined,
    customFields?: Record<string, unknown>,
    displayToast?: boolean,
  ) => Promise<void>;
  updateVerificationAPI: (
    verificationPayload: IVerification,
    appointment: CalendarAppointment,
  ) => Promise<boolean>;
  handleDialogClose: () => void;
  setSelectedRecurringType?: (value: EditRType) => void;
  syncBackendErrorsToTabs?: SyncBackendErrorsFn;
  clearTabErrors?: (tab: string) => void;
}

export type UseAppointmentDialogSubmitReturn = (
  appointmentNew: CalendarAppointment,
  customFields?: Record<string, unknown>,
  verificationPayload?: IVerification,
  isCustomFieldsDirty?: boolean,
  isVerificationDirty?: boolean,
  billing?: AppointmentBillingResponse,
) => Promise<void>;

export const useAppointmentDialogSubmit = ({
  mode,
  appointment,
  selectedRecurringType,
  saveCustomFieldsForAppointment,
  updateVerificationAPI,
  handleDialogClose,
  setSelectedRecurringType,
  syncBackendErrorsToTabs,
  clearTabErrors,
}: UseAppointmentDialogSubmitProps): UseAppointmentDialogSubmitReturn => {
  const {
    addAppointments,
    updateAppointments,
    getAllAppointments,
    handleLoading,
  } = useContext(AppointmentsContext);

  const { selectedOrganization: tenantId } = useContext(LayoutContext);
  let hasValidationErrors = false;

  return useCallback(
    async (
      appointmentNew,
      customFields,
      verificationPayload,
      isCustomFieldsDirty = false,
      isVerificationDirty = false,
      billing,
    ): Promise<void> => {
      // TODO
      // document tab data saving logic being triggered from Tab itself
      // Verification tab
      // CustomFields===== skipped
      // Billing tab
      // Appointment Info
      let isRefresh: boolean = false;
      let isChanged: boolean = false;
      let isWarningsOnly: boolean = false;

      try {
        handleLoading(true);
        if (mode === 'create') {
          clearTabErrors?.('appointmentInfo');
          isRefresh = true;
          const created = await addAppointments(
            [appointmentNew],
            syncBackendErrorsToTabs,
          );
          const createdAppointment =
            Array.isArray(created) && created.length ? created[0] : undefined;
          await saveCustomFieldsForAppointment(
            createdAppointment?.appointmentId,
            customFields,
          );
          if (billing && createdAppointment?.appointmentId && tenantId) {
            const isRecurring = !!createdAppointment?.appointmentMetaData;
            const billingPayload = buildBillingPayload(
              billing,
              createdAppointment,
              isRecurring,
            );
            if (billingPayload?.clientBilling?.length) {
              const response = await saveAppointmentBilling(
                createdAppointment?.appointmentId,
                tenantId,
                billingPayload,
              );
              if (response.warnings) {
                isWarningsOnly = true;
                syncBackendErrorsToTabs?.(response.warnings);
              }
            }
          }
        } else {
          clearTabErrors?.('appointmentInfo');
          if (appointmentNew?.rrule) {
            appointmentNew = {
              ...appointmentNew,
              appointmentMetaData: getappointmentMetaDataPayload({
                appointment: appointmentNew,
              }),
            };

            isRefresh = true;

            delete appointmentNew['rrule'];

            isChanged = hasMetadataChanged(
              appointment?.appointmentMetaDatas[0],
              appointmentNew?.appointmentMetaData,
            );
          }

          // Collect promises for parallel execution
          const promises: Promise<unknown>[] = [];
          const promiseTypes: string[] = [];

          if (appointmentNew) {
            promises.push(
              updateAppointments(
                [
                  {
                    ...appointment,
                    ...appointmentNew,
                    appointmentId: appointment?.appointmentId,
                    appointmentmetadataid: appointment?.appointmentmetadataid,
                  },
                ],
                selectedRecurringType,
                isChanged,
                syncBackendErrorsToTabs,
              ) as unknown as Promise<void>,
            );
            promiseTypes.push('updateAppointments');
          }

          if (billing && appointment?.appointmentId && tenantId) {
            const isRecurring = !!(
              appointmentNew?.appointmentMetaData ||
              appointment?.appointmentMetaData
            );
            const billingPayload = buildBillingPayload(
              billing,
              appointmentNew ?? appointment,
              isRecurring,
            );

            if (billingPayload?.clientBilling?.length) {
              promises.push(
                updateAppointmentBilling(
                  appointment.appointmentId,
                  tenantId,
                  billingPayload,
                ),
              );
              promiseTypes.push('updateBilling');
            }
          }

          if (isCustomFieldsDirty) {
            promises.push(
              saveCustomFieldsForAppointment(
                appointment?.appointmentId,
                customFields,
                !appointmentNew,
              ),
            );
            promiseTypes.push('customFields');
          }

          if (isVerificationDirty) {
            promises.push(
              updateVerificationAPI(verificationPayload, appointment),
            );
            promiseTypes.push('verification');
          }

          // Execute all promises in parallel and process responses
          if (promises.length > 0) {
            const results = await Promise.all(promises);

            for (let i = 0; i < results.length; i++) {
              const result = results[i];
              const type = promiseTypes[i];

              if (type === 'updateAppointments') {
                // Handle warnings from appointment update
                if (result?.warnings) {
                  isWarningsOnly = true;
                  syncBackendErrorsToTabs?.(result.warnings);
                } else if (!appointmentNew) {
                  showToast('Appointment Updated Successfully!', 'success');
                }
              } else if (type === 'updateBilling') {
                if (!appointmentNew) {
                  showToast(
                    'Appointment Billing Updated Successfully!',
                    'success',
                  );
                }

                if (result?.warnings) {
                  isWarningsOnly = true;
                  syncBackendErrorsToTabs?.(result.warnings);
                  await new Promise((resolve) => setTimeout(resolve, 1000));
                }
              } else if (
                type === 'verification' ||
                type === 'updateAppointments'
              ) {
                if (!result) {
                  return;
                } else if (result?.warnings) {
                  isWarningsOnly = true;
                  syncBackendErrorsToTabs?.(result.warnings);
                }
              }
              if (isWarningsOnly) {
                await new Promise((resolve) => setTimeout(resolve, 2000));
              }
            }
          }
        }
        if (isRefresh) {
          // For recurring appointments, refresh all to capture recurrences
          await getAllAppointments(true);
          setSelectedRecurringType?.(null);
        }
        if (mode === 'create') {
          showToast('Appointment Created Successfully!', 'success');
        } else if (appointmentNew) {
          showToast('Appointment Updated Successfully!', 'success');
        }
        if (!hasValidationErrors && !isWarningsOnly) {
          handleDialogClose();
        } else if (isWarningsOnly) {
          setTimeout(() => {
            handleDialogClose();
          }, 2000);
          isWarningsOnly = false;
        }
      } catch (error) {
        const errors = error?.response?.data?.errors;
        const warnings = error?.response?.data?.warnings;

        if (Array.isArray(errors) && errors.length && syncBackendErrorsToTabs) {
          syncBackendErrorsToTabs(errors);
          hasValidationErrors = true;
          if (
            Array.isArray(warnings) &&
            warnings?.length &&
            syncBackendErrorsToTabs
          ) {
            syncBackendErrorsToTabs(warnings);
            isWarningsOnly = true;
          }
          return;
        }
      } finally {
        handleLoading(false);
        if (!hasValidationErrors && !isWarningsOnly) {
          handleDialogClose();
        }
      }
    },
    [
      mode,
      appointment,
      selectedRecurringType,
      tenantId,
      addAppointments,
      updateAppointments,
      saveCustomFieldsForAppointment,
      updateVerificationAPI,
      getAllAppointments,
      handleDialogClose,
    ],
  );
};
