import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { recurringTypes } from '../../utils/recurringAppointments.utils';
import { Label } from '@/components/ui/label';
import { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { EditRType } from '../Scheduler/types';

interface AppointmentDeleteRecurringDialogProps {
  isOpen: boolean;
  title?: string;
  onClose?: () => void;
  handleSubmitClick?: () => void;
  handleOnClick?: (value: EditRType) => void;
  buttonTitle?: string;
  selectedRecurringType?: EditRType | null;
  isRecurrenceChanged?: boolean;
}

const EditRecurringAppointment = ({
  isOpen,
  title,
  handleSubmitClick,
  handleOnClick,
  onClose,
  buttonTitle,
  selectedRecurringType,
  isRecurrenceChanged,
}: AppointmentDeleteRecurringDialogProps): ReactElement => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[378px] p-0 rounded-[4px] gap-0">
        <DialogHeader className="flex items-center flex-row gap-2 border-b p-4">
          <DialogTitle className="text-lg font-semibold">{title}</DialogTitle>
        </DialogHeader>
        <div className="p-6 flex flex-col gap-3">
          {(isRecurrenceChanged
            ? recurringTypes.filter((type) => type.value !== 'this')
            : recurringTypes
          ).map((type, ind: number) => {
            return (
              <Label
                htmlFor={type.value}
                className={`flex items-center gap-2 cursor-pointer !w-fit`}
                key={type.value + ind}
              >
                <input
                  type="radio"
                  id={type.value}
                  value={type.value}
                  checked={type.value === selectedRecurringType}
                  onChange={() => {
                    handleOnClick(type.value);
                  }}
                  className={`h-4 w-4 accent-cpl-primary-blue ring-cpl-primary-blue focus:ring-cpl-secondary-light-blue hover:ring-cpl-secondary-light-blue`}
                />
                <span
                  className={`${type.value === selectedRecurringType ? 'text-cpl-secondary-light-blue' : 'text-cpl-text-medium-dark'} hover:text-cpl-secondary-light-blue`}
                >
                  {type.label}
                </span>
              </Label>
            );
          })}
        </div>
        {buttonTitle?.length && (
          <div className="flex items-center justify-center py-3 border-t border-cpl-secondary-grey-mediem">
            <Button onClick={handleSubmitClick}>{buttonTitle}</Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default EditRecurringAppointment;
