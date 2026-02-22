import { useContext, useState, type FC } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import type { CalendarAppointment } from '../../eventTypes';
import { Button } from '@/components/ui/button';
import { TrashSimpleIcon } from '@nds/icon-library';
import { Label } from '@/components/ui/label';
import { AppointmentsContext } from '../../contextProvider/AppointmentContextProvider';
import { ConfirmDeleteDialog } from './AppointmentSummaryConfirmDeleteDialog';

interface AppointmentSummaryDeleteDialogProps {
  isOpen: boolean;
  onClose: () => void;
  appointment: CalendarAppointment | null;
}

export const AppointmentSummaryDeleteDialog: FC<
  AppointmentSummaryDeleteDialogProps
> = ({ isOpen, onClose, appointment }) => {
  const [deletionScope, setDeletionScope] = useState('currentAppointment');
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const { deleteAppointments } = useContext(AppointmentsContext);

  const handleDelete = async (): Promise<void> => {
    if (deletionScope === 'currentAppointment') {
      try {
        await deleteAppointments([appointment]);
        setShowConfirmDialog(false);
        onClose();
      } catch (err) {
        console.error('Deletion failed', err);
      }
    } else {
      // For recurring/allAppointments
    }
  };

  return (
    <Dialog open={isOpen}>
      <DialogContent className="sm:max-w-[350px] stripe-border">
        <div className="text-l text-center font-bold pb-4">
          Delete Recurring Appointment
        </div>
        <div className="flex flex-col gap-3 px-3">
          <Label className="flex gap-2 items-center">
            <input
              type="radio"
              value="currentAppointment"
              checked={deletionScope === 'currentAppointment'}
              onChange={() => setDeletionScope('currentAppointment')}
            />
            This Appointment
          </Label>

          <Label className="flex gap-2 items-center">
            <input
              type="radio"
              value="recurringAppointments"
              checked={deletionScope === 'recurringAppointments'}
              onChange={() => setDeletionScope('recurringAppointments')}
            />
            Recurring Appointments
          </Label>

          <Label className="flex gap-2 items-center">
            <input
              type="radio"
              value="allAppointments"
              checked={deletionScope === 'allAppointments'}
              onChange={() => setDeletionScope('allAppointments')}
            />
            All Appointments
          </Label>
        </div>

        <div className="flex justify-center gap-4 border border-0 border-t-2 mt-4 pt-2">
          <Button
            onClick={() => {
              if (deletionScope === 'currentAppointment') {
                setShowConfirmDialog(true);
              }
            }}
            className="flex items-center gap-1 border bg-cpl-primary-blue text-white px-4 py-1 rounded hover:bg-cpl-primary-blue-dark"
          >
            <TrashSimpleIcon height={12} width={12} />
            Delete
          </Button>
          <Button className="bg-transparent text-primary border radius-0 border-primary hover:bg-primary/10">
            Cancel
          </Button>
        </div>

        <ConfirmDeleteDialog
          isOpen={showConfirmDialog}
          onCancel={() => setShowConfirmDialog(false)}
          onConfirm={handleDelete}
        />
      </DialogContent>
    </Dialog>
  );
};
