import { Button } from '@/components/ui/button';
import { AppointmentFormCTAsProps } from '../../appointmentTypes';
import { ReactElement } from 'react';

const AppointmentFormCTAs = ({
  isCancelingAppointment,
  setIsConfirmationCancelDialog,
  setIsCancelingAppointment,
  isDisable,
}: AppointmentFormCTAsProps): ReactElement => {
  return (
    <div className="flex justify-between items-center bg-white w-full py-4 border-t border-cpl-secondary-light-grey">
      {isCancelingAppointment ? (
        <div className="w-full flex justify-center">
          <Button
            type="button"
            className="rounded-[4px]"
            onClick={() => {
              setIsConfirmationCancelDialog(true);
              setIsCancelingAppointment(false); // 🔥 required
            }}
          >
            Cancel Appointment
          </Button>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              className="rounded-[4px] text-cpl-error-secondary border-cpl-error-secondary hover:bg-cpl-error-secondary"
              onClick={() => {
                setIsConfirmationCancelDialog(true);
              }}
            >
              Delete
            </Button>
            <Button
              type="button"
              variant="outline"
              className="rounded-[4px]"
              onClick={() => {
                setIsCancelingAppointment(true);
              }}
            >
              Cancel Appointment
            </Button>
          </div>
          <div className="flex gap-4">
            <Button
              type="submit"
              className={`rounded-[4px] ${isDisable ? 'opacity-50 cursor-not-allowed' : ''}`}
              disabled={isDisable}
            >
              Save Changes
            </Button>
          </div>
        </>
      )}
    </div>
  );
};

export default AppointmentFormCTAs;
