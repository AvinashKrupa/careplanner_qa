import { ReactElement } from 'react';
import { CalendarAppointment, IextendedProps } from '../../eventTypes';

export type ViewType = 'grid' | 'list' | 'timeline';

export type MainCalendarView =
  | 'dayGridMonth'
  | 'timeGridWeek'
  | 'timeGridDay'
  | 'resourceTimelineDay'
  | 'resourceTimelineWeek'
  | 'resourceTimelineMonth'
  | 'customDates';

export type CalendarView =
  | 'dayGridMonth'
  | 'timeGridWeek'
  | 'timeGridDay'
  | 'listDay'
  | 'listWeek'
  | 'listMonth'
  | 'resourceTimelineDay'
  | 'resourceTimelineWeek'
  | 'resourceTimelineMonth'
  | 'custom2Day'
  | 'custom3Day'
  | 'custom4Day'
  | 'custom5Day'
  | 'custom6Day'
  | 'custom7Day'
  | 'custom2Week'
  | 'custom3Week'
  | 'custom4Week'
  | 'customDates';
export interface ViewOption {
  value: CalendarView;
  label: string;
}

export const viewMapping: Record<CalendarView, string> = {
  dayGridMonth: 'Month',
  timeGridWeek: 'Week',
  timeGridDay: 'Day',
  listDay: 'Day',
  listWeek: 'Week',
  listMonth: 'Month',
  resourceTimelineDay: 'Day',
  custom2Day: '2 Days',
  custom3Day: '3 Days',
  custom4Day: '4 Days',
  custom5Day: '5 Days',
  custom6Day: '6 Days',
  custom7Day: '7 Days',
  custom2Week: '2 Weeks',
  custom3Week: '3 Weeks',
  custom4Week: '4 Weeks',
  customDates: 'Custom Dates',
};

export const CUSTOM_WEEK_VIEWS: CalendarView[] = [
  'custom2Day',
  'custom3Day',
  'custom4Day',
  'custom5Day',
  'custom6Day',
  'custom7Day',
  'custom2Week',
  'custom3Week',
  'custom4Week',
];

export interface IAppointmentDialog {
  isOpen: boolean;
  appointment: CalendarAppointment;
}

export interface IEventMiniCardProps {
  event: unknown;
  duration?: number;
  actions?: ReactElement;
  onOpenMoreEvents?: (appointments: CalendarAppointment[]) => void;
  onEventClick?: (appointment: CalendarAppointment) => void;
}

export interface SchedulerProps {
  currentView: CalendarView;
  appointments: CalendarAppointment[];
  onDateClick: (date: Date) => void;
  onEventClick: (id: string, extendedProps: IextendedProps) => void;
  handleDateChange: (info) => void;
  setCreateAppointmentDialogOpen: (isOpen: boolean) => void;
  updateAppointmentTime?: (appointment: CalendarAppointment) => void;
  mainCalendarView?: MainCalendarView;
  setMainCalendarView?: (view?: MainCalendarView) => void;
  handleEditAppointment?: (appointment: CalendarAppointment) => void;
}

export type EditRType = 'this' | 'thisandfollowing' | 'entireseries';

export interface IrecurringTypes {
  label: string;
  value: EditRType;
  description: string;
}
