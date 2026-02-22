import { useMemo } from 'react';
import {
  FullCalendarAdapter,
  FullCalendarAppointment,
} from '../adapters/FullCalendarAdapter';
import { CalendarAppointment } from '../eventTypes';

export const useFullCalendarAdapter = (
  appointments: CalendarAppointment[],
): { fullCalendarAppointments: FullCalendarAppointment[] } => {
  const fullCalendarAppointments = useMemo(() => {
    // Ensure appointments exist before mapping
    return appointments?.length > 0
      ? FullCalendarAdapter.adaptEvents(appointments)
      : [];
  }, [appointments]);

  return { fullCalendarAppointments };
};
