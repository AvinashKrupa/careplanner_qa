import type { CalendarAppointment } from '../../eventTypes';

type AppointmentAction =
  | { type: 'NEW_APPOINTMENT'; payload: CalendarAppointment[] }
  | { type: 'UPDATE_APPOINTMENT'; payload: CalendarAppointment[] }
  | { type: 'DELETE_APPOINTMENT'; payload: CalendarAppointment[] }
  | { type: 'SET_APPOINTMENTS'; payload: CalendarAppointment[] };

export const appointmentReducer = (
  state: CalendarAppointment[],
  action: AppointmentAction,
): CalendarAppointment[] => {
  switch (action.type) {
    case 'NEW_APPOINTMENT':
      return [...state, ...action.payload];
    case 'SET_APPOINTMENTS':
      return [...action.payload];
    case 'UPDATE_APPOINTMENT': {
      const updatedIds = new Set(
        action.payload.map((app) => app.appointmentId),
      );

      return [
        ...state.filter((app) => !updatedIds.has(app.appointmentId)),
        ...action.payload,
      ];
    }
    case 'DELETE_APPOINTMENT': {
      const updatedIds = new Set(
        action.payload.map((app) => app.appointmentId),
      );
      return [...state.filter((app) => !updatedIds.has(app.appointmentId))];
    }
    default:
      return state;
  }
};
