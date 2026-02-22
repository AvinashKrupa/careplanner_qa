export type CalendarViewType =
  | 'timeGridDay'
  | 'custom2Day'
  | 'custom3Day'
  | 'custom4Day'
  | 'custom5Day'
  | 'custom6Day'
  | 'custom7Day'
  | 'custom2Week'
  | 'custom3Week'
  | 'timeGridWeek'
  | 'custom4Week'
  | 'dayGridMonth';

/**
 * Returns the calendar view string for a given date range.
 * @param from Start date (string or Date)
 * @param to End date (string or Date)
 */
export function getCalendarViewForRange(
  from: string | Date,
  to: string | Date,
): CalendarViewType | undefined {
  const start = new Date(from);
  const end = new Date(to);
  const diffDays =
    Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  switch (diffDays) {
    case 1:
      return 'timeGridDay'; // Assuming 'timeGridDay' is the default 1-day view
    case 2:
      return 'custom2Day';
    case 3:
      return 'custom3Day';
    case 4:
      return 'custom4Day';
    case 5:
      return 'custom5Day';
    case 6:
      return 'custom6Day';
    case 7:
      return 'timeGridWeek'; // Assuming 'timeGridWeek' is the default 7-day view
    case 14:
      return 'custom2Week';
    case 21:
      return 'custom3Week';
    case 28:
      return 'custom4Week';
    default:
      return diffDays > 28 ? 'dayGridMonth' : undefined;
  }
}
