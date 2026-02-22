import { EditRType } from '@/pages/Calendar/components/Scheduler/types';
import { AppointmentsContext } from '@/pages/Calendar/contextProvider/AppointmentContextProvider';
import { CalendarAppointment } from '@/pages/Calendar/eventTypes';
import { recurringTypes } from '@/pages/Calendar/utils/recurringAppointments.utils';
import { useCallback, useContext } from 'react';

export interface UseAppointmentCancelProps {
  mode: 'create' | 'edit';
  appointment?: CalendarAppointment;
  selectedRecurringType: EditRType | null;
  handleDialogClose: () => void;
}

export type UseAppointmentCancelReturn = (
  appointmentNew: CalendarAppointment,
) => Promise<void>;

export const useAppointmentCancel = ({
  mode,
  appointment,
  selectedRecurringType,
  handleDialogClose,
}: UseAppointmentCancelProps): UseAppointmentCancelReturn => {
  const { cancelAppointments, getAllAppointments } =
    useContext(AppointmentsContext);

  return useCallback(
    async (appointmentNew: CalendarAppointment): Promise<void> => {
      if (mode !== 'edit' || !appointment) return;

      let isRefresh = false;
      const updatedAppointment = appointmentNew;

      if (recurringTypes.map((t) => t.value)?.includes(selectedRecurringType)) {
        isRefresh = true;
      }

      await cancelAppointments(
        [
          {
            ...updatedAppointment,
            startDateTime: new Date(updatedAppointment?.startDateTime),
            endDateTime: new Date(updatedAppointment?.endDateTime),
          },
        ],
        selectedRecurringType,
      );

      if (isRefresh) {
        // For recurring appointments, refresh all to capture recurrences
        await getAllAppointments(true);
      }

      handleDialogClose();
    },
    [
      mode,
      appointment,
      selectedRecurringType,
      cancelAppointments,
      handleDialogClose,
    ],
  );
};
