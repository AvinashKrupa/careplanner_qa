import { FC, useCallback } from 'react';
import { CloseIcon, ArrowLeftIcon } from '@nds/icon-library';
import AppointmentsForm from '../AppointmentsForm';
import AppointmentFormCTAs from '../AppointmentsForm/AppointmentFormCTAs';
import { AppointmentSidePanelProps } from '../../appointmentTypes';
import useAppointmentFormHook from '@/hooks/useAppointmentFormHook';

const AppointmentSidePanel: FC<AppointmentSidePanelProps> = ({
  onSubmit,
  mode,
  appointment,
  onBack,
  setIsConfirmationCancelDialog,
  isCancelAppointment,
}: AppointmentSidePanelProps) => {
  const handleSaveChanges = useCallback(
    (values) => {
      if (values) {
        onSubmit(values);
      }
    },
    [onSubmit],
  );
  const hookMethods = useAppointmentFormHook({
    appointment,
    handleFromSubmit: handleSaveChanges,
    isCancelAppointment: isCancelAppointment,
  });
  const { isDirty, isCancelingAppointment, setIsCancelingAppointment } =
    hookMethods;

  const getBackToScreen = (): void => {
    if (isCancelingAppointment && !isCancelAppointment) {
      setIsCancelingAppointment(false);
    } else {
      onBack();
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4 p-4 pb-0">
        <h2 className="text-xl font-semibold text-center flex items-center gap-3">
          <button onClick={getBackToScreen} className="flex items-center gap-2">
            <ArrowLeftIcon
              color="var(--color-cpl-primary-greyish-blue)"
              height={32}
              width={32}
            />
            {mode === 'edit'
              ? isCancelingAppointment
                ? 'Cancel Appointment'
                : 'Edit Appointment'
              : ''}
          </button>
        </h2>
        <button onClick={getBackToScreen}>
          <CloseIcon
            color="var(--color-cpl-primary-greyish-blue)"
            height={'32px'}
            width={'32px'}
          />
        </button>
      </div>
      <div className="p-4 border-t border-cpl-secondary-light-grey">
        <AppointmentsForm
          appointment={appointment}
          hookMethods={hookMethods}
          mode={mode}
          actions={
            <AppointmentFormCTAs
              isCancelingAppointment={isCancelingAppointment}
              setIsCancelingAppointment={setIsCancelingAppointment}
              setIsConfirmationCancelDialog={(value) => {
                setIsConfirmationCancelDialog(value);
                if (value) {
                  setIsCancelingAppointment(false);
                }
              }}
              isDisable={!isDirty}
            />
          }
        />
      </div>
    </div>
  );
};

export default AppointmentSidePanel;
