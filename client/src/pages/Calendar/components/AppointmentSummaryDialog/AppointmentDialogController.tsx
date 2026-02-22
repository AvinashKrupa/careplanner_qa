import { ReactElement, useState } from 'react';
import type { CalendarAppointment } from '../../eventTypes';

import AppointmentDeleteRecurringDialog from './AppointmentDeleteRecurringDialog';
import { ConfirmDeleteDialog } from './AppointmentSummaryConfirmDeleteDialog';
import { recurringTypes } from '../../utils/recurringAppointments.utils';
import AppointmentSummaryDialog from './AppointmentSummaryDialog';
import { EditRType } from '../Scheduler/types';

interface AppointmentDialogControllerProps {
  isOpen: boolean;
  onClose: () => void;
  appointment: CalendarAppointment | null;
  onDelete?: ({ appointment, selectedRecurringType }) => void;
  showDeleteDialog: boolean;
  onEdit?: (appointment: CalendarAppointment) => void;
  handleOpenDialog?: () => void;
}

const AppointmentDialogController = ({
  isOpen,
  onClose,
  appointment,
  onDelete,
  showDeleteDialog,
  onEdit,
  handleOpenDialog,
}: AppointmentDialogControllerProps): ReactElement | null => {
  if (!appointment) return null;

  const [showConfirmDialog, setShowConfirmDialog] = useState<boolean>(false);
  const [recurringDeleteDialogIsOpen, setRecurringDeleteDialogIsOpen] =
    useState<boolean>(false);

  const [selectedRecurringType, setSelectedRecurringType] =
    useState<EditRType>(null);

  const handleOnClose = (): void => {
    onClose();
    setShowConfirmDialog(false);
    setRecurringDeleteDialogIsOpen(false);
    setSelectedRecurringType(null);
  };

  return (
    <>
      <AppointmentSummaryDialog
        isOpen={isOpen && !showDeleteDialog}
        onClose={onClose}
        appointment={appointment}
        onDelete={() => {
          onClose();
          return appointment.appointmentmetadataid
            ? setRecurringDeleteDialogIsOpen(true)
            : setShowConfirmDialog(true);
        }}
        onEdit={onEdit}
      />

      <AppointmentDeleteRecurringDialog
        selectedRecurringType={selectedRecurringType}
        isOpen={recurringDeleteDialogIsOpen}
        onCancel={() => {
          handleOpenDialog?.();
          setRecurringDeleteDialogIsOpen(false);
        }}
        title="Delete Recurring Appointment"
        handleOnclick={(recurrenceType) => {
          setShowConfirmDialog(true);
          setSelectedRecurringType(recurrenceType);
        }}
        onClose={handleOnClose}
      />

      <ConfirmDeleteDialog
        isOpen={showConfirmDialog}
        onBack={() => {
          setShowConfirmDialog(false);
        }}
        onConfirm={() => {
          onDelete?.({ appointment: appointment, selectedRecurringType } as {
            appointment: CalendarAppointment;
            selectedRecurringType?: EditRType;
          });
          onClose();
          handleOnClose();
        }}
        title="Confirm Delete"
        onClose={handleOnClose}
        message={
          !!selectedRecurringType
            ? `Are you sure you want to delete ${recurringTypes.find((r) => r.value === selectedRecurringType)?.label?.toLowerCase()}?`
            : 'Are you sure you want to delete this appointment?'
        }
      />
    </>
  );
};

export default AppointmentDialogController;
