import { CalendarPreferences } from '../types/calendarPreferences.types';

export interface CalendarAppointment {
  appointmentType?: string | null;
  isCancel?: boolean | null;
  isComplete?: boolean | null;
  appointmentCompletionStatus?: string | null;
  statuss?: {
    statusName?: string | null;
  }[];
}

const matchesType = (
  appointment: CalendarAppointment,
  prefs: CalendarPreferences,
): boolean => {
  switch (appointment.appointmentType) {
    case 'Service':
      return prefs.appointmentTypes.service;
    case 'Non-Service':
      return prefs.appointmentTypes.nonService;
    case 'Break Time':
      return prefs.appointmentTypes.breakTime;
    case 'Drive Time':
      return prefs.appointmentTypes.driveTime;
    case 'Unavailable':
      return prefs.appointmentTypes.unavailable;
    default:
      return false;
  }
};

const matchesState = (
  appointment: CalendarAppointment,
  prefs: CalendarPreferences,
): boolean => {
  // Exclude cancelled first
  if (prefs.status.excludeCancelled && appointment.isCancel === true) {
    return false;
  }

  // If both completed and incomplete filters are off, do not filter by state
  const wantsIncomplete = prefs.status.incomplete;
  const wantsCompleted = prefs.status.completed;
  if (!wantsIncomplete && !wantsCompleted) {
    return true;
  }

  // Apply completion filters
  if (wantsIncomplete && appointment.appointmentCompletionStatus === "Incomplete") {
    return true;
  }

  if (wantsCompleted && appointment.appointmentCompletionStatus  === "Completed") {
    return true;
  }

  // If it does not match any selected state
  return false;
};

export const filterAppointments = (
  appointments: CalendarAppointment[],
  preferences: CalendarPreferences,
): CalendarAppointment[] => {
  const hasAnyTypeFilter =
    preferences.appointmentTypes.service ||
    preferences.appointmentTypes.nonService ||
    preferences.appointmentTypes.breakTime ||
    preferences.appointmentTypes.driveTime ||
    preferences.appointmentTypes.unavailable;

  const hasAnyStateFilter =
    preferences.appointmentState.completed ||
    preferences.appointmentState.incomplete ||
    preferences.appointmentState.excludeCancelled;

  return appointments.filter((appointment) => {
    // If any type filter is ON, appointment must match type
    if (hasAnyTypeFilter && !matchesType(appointment, preferences)) {
      return false;
    }

    // If any state filter is ON, appointment must match state
    if (hasAnyStateFilter && !matchesState(appointment, preferences)) {
      return false;
    }

    return true;
  });
};