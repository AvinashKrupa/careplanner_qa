import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ArrowLeftIcon } from '@nds/icon-library';
import { recurringTypes } from '../../utils/recurringAppointments.utils';
import { Label } from '@/components/ui/label';
import { ReactElement } from 'react';
import { EditRType } from '../Scheduler/types';

interface AppointmentDeleteRecurringDialogProps {
  isOpen: boolean;
  onCancel: () => void;
  title?: string;
  handleOnclick?: (value?: EditRType) => void;
  onClose?: () => void;
  selectedRecurringType?: EditRType | null;
}

const AppointmentDeleteRecurringDialog = ({
  isOpen,
  onCancel,
  title,
  handleOnclick,
  onClose,
  selectedRecurringType,
}: AppointmentDeleteRecurringDialogProps): ReactElement => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[378px] p-0 rounded-[4px] gap-0">
        <DialogHeader className="flex items-center flex-row gap-2 border-b p-4">
          <button
            className="flex items-center gap-2"
            onClick={() => {
              onCancel();
            }}
          >
            <ArrowLeftIcon />
            <DialogTitle
              className="text-lg font-semibold truncate max-w-[300px]"
              title={title}
            >
              {title}
            </DialogTitle>
          </button>
        </DialogHeader>
        <div className="p-6 flex flex-col gap-3">
          {recurringTypes.map((type, ind: number) => {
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
                    handleOnclick(type.value);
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
      </DialogContent>
    </Dialog>
  );
};

export default AppointmentDeleteRecurringDialog;
