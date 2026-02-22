import { useCallback, useContext, useEffect, useState } from 'react';
import { AppointmentsContext } from '../../contextProvider/AppointmentContextProvider';
import { CalendarAppointment } from '../../eventTypes';
import AppointmentDialog from './AppointmentDialog';
import AppointmentTypeDialog from './AppointmentTypeDialog';
import { base64ToFile } from './utils';
import { EditRType } from '../Scheduler/types';
import {
  buildCustomFieldsPayload,
  saveAppointmentCustomFieldsApi,
  updateAppointmentCustomFieldsApi,
} from '../../services/customFieldService';
import { LayoutContext } from '../../contextProvider/LayoutProvider';
import { showToast } from '../../utils/toastUtils';
import { CustomFieldConfig } from './TabComponents/customField/cutomFieldType';
import { toLocal } from '@/utils/dateUtils';
import {
  deleteSignature,
  uploadSignature,
} from '../../services/appointmentService';
import { AppointmentDialogErrorProvider } from './Error/context/AppointmentDialogErrorProvider';
import { useAppointmentCancel } from '@/hooks/useAppointmentCancel';

export interface AppointmentDialogContainerProps {
  isOpen: boolean;
  handleDialogClose: () => void;
  mode: 'create' | 'edit';
  initialDate?: Date;
  appointment?: CalendarAppointment;
  title?: string;
  dialogId?: string;
  handleOpenDialog?: () => void;
  onDelete?: ({ appointment, selectedRecurringType }) => void;
}

function AppointmentDialogContainer({
  isOpen,
  handleDialogClose,
  mode,
  initialDate,
  appointment,
  handleOpenDialog,
  onDelete,
}: AppointmentDialogContainerProps): JSX.Element | null {
  const { updateAppointmentFromVerificaton } = useContext(AppointmentsContext);
  const [selectedRecurringType, setSelectedRecurringType] =
    useState<EditRType>(null);
  const [appointmentType, setAppointmentType] = useState<string | null>(
    appointment?.appointmentType || null,
  );
  // Don't mutate appointment props
  const [localAppointment, setLocalAppointment] = useState<
    CalendarAppointment | undefined
  >();
  const [dynamicCustomFields, setDynamicCustomFields] = useState<
    CustomFieldConfig[]
  >([]);
  const { selectedOrganization: tenantId } = useContext(LayoutContext);

  useEffect(() => {
    if (isOpen && mode === 'edit' && appointment?.appointmentType) {
      const fixedAppointment = {
        ...appointment,
        startDateTime: appointment.startDateTime
          ? toLocal(new Date(appointment.startDateTime))
          : undefined,
        endDateTime: appointment.endDateTime
          ? toLocal(new Date(appointment.endDateTime))
          : undefined,
        startDate: appointment.startDateTime
          ? toLocal(new Date(appointment.startDateTime))
          : undefined,
      };
      setAppointmentType(appointment.appointmentType);
      setLocalAppointment(fixedAppointment);
    } else if (isOpen && mode === 'create') {
      setAppointmentType(null);
      setLocalAppointment(undefined);
    }
    return () => {
      setLocalAppointment(undefined);
      setAppointmentType(null);
      setSelectedRecurringType(null);
    };
  }, [isOpen, mode]);

  const saveCustomFieldsForAppointment = async (
    apptId: string | undefined,
    customFields?: Record<string, unknown>,
    displayToast: boolean = true,
  ): Promise<void> => {
    if (!apptId) return;
    if (!customFields || Object.keys(customFields).length === 0) return;
    if (!dynamicCustomFields) return;

    const payload = buildCustomFieldsPayload(
      tenantId,
      apptId,
      customFields,
      dynamicCustomFields,
    );

    try {
      if (mode === 'create') {
        await saveAppointmentCustomFieldsApi(payload);
      } else {
        await updateAppointmentCustomFieldsApi(payload);
        if (displayToast) {
          showToast('Appointment Updated Successfully!', 'success');
        }
      }
    } catch (err) {
      showToast('Custom Field Data Update Failed', 'error');
      console.error('Failed to save custom fields', err);
    }
  };

  const updateVerificationAPI = useCallback(
    async (verificationPayloadObj, appointment): Promise<boolean> => {
      // ⚙️ Step 3: Update verification via API
      const verficationResponse = await updateAppointmentFromVerificaton(
        appointment,
        {
          verification: verificationPayloadObj,
        },
      );
      const uploadPromises: Promise<unknown>[] = [];
      // From Verification response ovveride the staffverificationid and clientverificationid wiithin verficationPayloadObj staffDetails and clientDetails
      if (verificationPayloadObj?.staffDetails?.length) {
        verficationResponse.staffDetails?.forEach((updatedStaff) => {
          const staffDetail = verificationPayloadObj.staffDetails?.find(
            (staff) => staff.staffId === updatedStaff.staffId,
          );
          if (staffDetail) {
            staffDetail.staffverificationid =
              updatedStaff.appointmentverificationstaffid;
          }
        });
      }

      if (verificationPayloadObj?.clientDetails?.length) {
        verficationResponse.clientDetails?.forEach((updatedClient) => {
          const clientDetail = verificationPayloadObj.clientDetails?.find(
            (client) => client.clientId === updatedClient.clientId,
          );
          if (clientDetail) {
            clientDetail.clientverificationid =
              updatedClient.appointmentverificationclientid;
          }
        });
      }
      if (verificationPayloadObj?.staffDetails?.length) {
        for (const staffVerification of verificationPayloadObj.staffDetails) {
          if (staffVerification?.signature?.length) {
            const staffPayload = {
              file: base64ToFile(
                staffVerification.signature,
                `${staffVerification.staffverificationid}.svg`,
                'image/svg+xml',
              ),
              entityId: staffVerification.staffverificationid,
              DocumentTypeName: 'StaffSignature',
            };

            uploadPromises.push(
              uploadSignature(
                staffPayload,
                staffVerification?.staffverificationid,
              ),
            );
          } else {
            uploadPromises.push(
              deleteSignature(staffVerification.staffverificationid),
            );
          }
        }
      }

      // Client signatures (only if client was dirty)
      if (verificationPayloadObj?.clientDetails?.length) {
        for (const clientVerification of verificationPayloadObj.clientDetails) {
          if (clientVerification?.signature?.length) {
            const clientPayload = {
              file: base64ToFile(
                clientVerification.signature,
                `${clientVerification.clientverificationid}.svg`,
                'image/svg+xml',
              ),
              entityId: clientVerification.clientverificationid,
              DocumentTypeName: 'ClientSignature',
            };
            uploadPromises.push(uploadSignature(clientPayload));
          } else {
            uploadPromises.push(
              deleteSignature(clientVerification.clientverificationid),
            );
          }
        }
      }
      try {
        await Promise.all(uploadPromises);
      } catch (error) {
        console.error('Error uploading signatures:', error);
        showToast('Some signatures failed to upload', 'error');
      }
      showToast('Appointment Verification Updated Successfully!', 'success');
      return true;
    },
    [],
  );

  const handleCancel = useAppointmentCancel({
    mode,
    appointment,
    selectedRecurringType,
    handleDialogClose,
  });

  const handleBack = (): void => {
    if (mode === 'edit') {
      handleDialogClose();
      handleOpenDialog();
    }
    setAppointmentType(null);
  };

  if (!isOpen) return null;

  const isEditReady =
    mode === 'create' ||
    (mode === 'edit' && localAppointment && appointmentType);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/15 max-h-screen backdrop-blur-[1px]">
      {!appointmentType && mode === 'create' ? (
        <div className="bg-white rounded-[4px] shadow-lg w-full max-w-[533px]">
          <AppointmentTypeDialog
            appointmentType={appointmentType}
            setAppointmentType={setAppointmentType}
            onClose={handleDialogClose}
          />
        </div>
      ) : isEditReady ? (
        <div className="bg-cpl-secondary-grey-light rounded-[4px] shadow-lg w-full max-w-[1327px]">
          <AppointmentDialogErrorProvider>
            <AppointmentDialog
              onCancel={handleCancel}
              mode={mode}
              initialDate={initialDate}
              appointment={localAppointment}
              onClose={handleDialogClose}
              onBack={handleBack}
              appointmentType={appointmentType}
              selectedRecurringType={selectedRecurringType}
              setSelectedRecurringType={setSelectedRecurringType}
              onDynamicFieldsLoaded={setDynamicCustomFields}
              onDelete={onDelete}
              saveCustomFieldsForAppointment={saveCustomFieldsForAppointment}
              updateVerificationAPI={updateVerificationAPI}
            />
          </AppointmentDialogErrorProvider>
        </div>
      ) : null}
    </div>
  );
}

export default AppointmentDialogContainer;
