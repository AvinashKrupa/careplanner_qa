import { addHours, isSameDay, startOfHour } from 'date-fns';
import { CalendarAppointment } from '../eventTypes';
import { CalendarView, CUSTOM_WEEK_VIEWS } from '../components/Scheduler/types';
import { toLocal } from '@/utils/dateUtils';

export const groupEventsByTimeSlot = (
  appointments: CalendarAppointment[],
): Map<string, CalendarAppointment[]> => {
  const eventGroups = new Map<string, CalendarAppointment[]>();

  appointments.sort(
    (a, b) =>
      new Date(a.startDateTime).getTime() - new Date(b.startDateTime).getTime(),
  );

  appointments.forEach((appointment) => {
    const start = toLocal(new Date(appointment.startDateTime));

    // combine date + hour
    const dayKey = `${start.getFullYear()}-${start.getMonth()}-${start.getDate()}`;
    const hourKey = start.getHours(); // 0–23
    const groupKey = `${dayKey}-${hourKey}`; // group id "2025-11-26-13"

    const group = eventGroups.get(groupKey) ?? [];

    if (!group.some((app) => app.appointmentId === appointment.appointmentId)) {
      group.push(appointment);
      eventGroups.set(groupKey, group);
    }
  });
  return eventGroups;
};

// Helper function to check if an appointment overlaps within the hour block
const isWithinHourRange = (time1: Date, hourBlockStart: Date): boolean => {
  const hourBlockEnd = addHours(hourBlockStart, 1);
  return time1 >= hourBlockStart && time1 < hourBlockEnd;
};

export const appointmentTypes = [
  {
    label: 'Appointment',
    value: 'Appointment',
  },
  {
    label: 'Service',
    value: 'Service Appointment',
  },
  {
    label: 'Non-service',
    value: 'Non-Service',
  },
  {
    label: 'Unavailable',
    value: 'unAvailable',
  },
  {
    label: 'Cancelled',
    value: 'cancelled',
  },
];

export const formatDayDate = (dateStr: string): string =>
  new Date(dateStr).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

export const formatTimeAMPM = (date: Date): string => {
  let hours = date.getHours();
  const minutes = date.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';

  // Convert to 12-hour format
  hours = hours % 12;
  hours = hours || 12; // Convert 0 to 12

  // Add leading zero to hours if needed
  const paddedHours = hours <= 9 ? `0${hours}` : hours.toString();

  // Ensure minutes are two digits
  const paddedMinutes = minutes < 10 ? `0${minutes}` : minutes.toString();

  return `${paddedHours}:${paddedMinutes} ${ampm}`;
};

export const formatFullDate = (date: Date): string => {
  const options: Intl.DateTimeFormatOptions = {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    weekday: 'long',
  };

  return date.toLocaleDateString('en-US', options);
};

export const formatDateRange = (
  startDateTime: Date | string,
  endDateTime: Date | string,
  options: {
    view?: CalendarView;
    viewTitle?: string;
    separator?: string;
    locale?: string;
  } = {},
): string => {
  const { view = 'timeGridDay', separator = ' - ', locale = 'en-US' } = options;

  const startDate = new Date(startDateTime);
  const endDate = new Date(endDateTime);

  const padDay = (day: number): string => (day < 10 ? `0${day}` : `${day}`);

  let normalizedView: string;
  if (view && CUSTOM_WEEK_VIEWS.includes(view)) {
    normalizedView = 'week';
  } else if (view && view.startsWith('timeGrid')) {
    normalizedView = view.replace('timeGrid', '').toLowerCase();
  } else if (view && view.startsWith('resourceTimeline')) {
    normalizedView = view.replace('resourceTimeline', '').toLowerCase();
  } else if (view && view.startsWith('dayGrid')) {
    normalizedView = 'month';
  } else {
    normalizedView = view || '';
  }

  const formatMonthShort = (date: Date): string =>
    new Intl.DateTimeFormat(locale, { month: 'short' }).format(date);

  const formatYear = (date: Date): number => date.getFullYear();

  if (normalizedView === 'day') {
    // Return like "Aug 04 2025"
    const month = formatMonthShort(startDate);
    const day = padDay(startDate.getDate());
    const year = formatYear(startDate);
    return `${month} ${day} ${year}`;
  }

  if (normalizedView === 'week') {
    // Return like "Aug 04 - Aug 10 2025"
    const startMonth = formatMonthShort(startDate);
    const startDay = padDay(startDate.getDate());
    const endMonth = formatMonthShort(endDate);
    const endDay = padDay(endDate.getDate());
    const year = formatYear(startDate);
    if (startMonth === endMonth) {
      // Same month
      return `${startMonth} ${startDay}${separator}${endMonth} ${endDay} ${year}`;
    }
    // Different months
    return `${startMonth} ${startDay}${separator}${endMonth} ${endDay} ${year}`;
  }

  if (normalizedView === 'month') {
    if (options.viewTitle) {
      return options.viewTitle;
    } else {
      // Return like "Aug 04 - Aug 08 2025"
      const startMonth = formatMonthShort(startDate);
      const startDay = padDay(startDate.getDate());
      const endMonth = formatMonthShort(endDate);
      const endDay = padDay(endDate.getDate());
      const year = formatYear(startDate);
      if (startMonth === endMonth) {
        return `${startMonth} ${startDay}${separator}${endDay} ${year}`;
      } else {
        return `${startMonth} ${startDay}${separator}${endMonth} ${endDay} ${year}`;
      }
    }
  }

  // Fallback formatting, e.g. for timeGridDay etc.
  // Format both dates and include separator
  const startMonth = formatMonthShort(startDate);
  const startDay = padDay(startDate.getDate());
  const startYear = formatYear(startDate);

  const endMonth = formatMonthShort(endDate);
  const endDay = padDay(endDate.getDate());
  const endYear = formatYear(endDate);

  if (startMonth === endMonth && startYear === endYear) {
    return `${startMonth} ${startDay}${separator}${endDay} ${startYear}`;
  } else {
    return `${startMonth} ${startDay} ${startYear}${separator}${endMonth} ${endDay} ${endYear}`;
  }
};
const processName = (fullName: string): string => {
  if (!fullName) {
    return '';
  }
  // Split name into parts (assuming format is "FirstName LastName")
  const parts = fullName.trim().split(/\s+/);
  const firstName = parts[0] || '';
  const lastName = parts[1] || '';

  // Get first 2 chars of first name (uppercase)
  const firstPart = firstName.slice(0, 2).toUpperCase();
  const secondPart = lastName.slice(0, 2).toUpperCase();

  // Add "01" as the initiative number (you can modify this part if needed)
  return `${firstPart}${secondPart}`;
};

export const generateNameCode = (
  staffName: string,
  clientName: string,
): string => {
  const staffCode = processName(staffName);
  const clientCode = processName(clientName);

  return `${staffCode ? staffCode : 'STAF'}-${clientCode?.length ? clientCode : 'CLNT'}`;
};

// export const generateEventTitle = (event: CalendarAppointment): string => {
//   const staffAndClientInit = generateNameCode(
//     event?.staffs?.[0]?.staffName,
//     event?.clients?.[0]?.clientName || '',
//   );

//   return `${staffAndClientInit}${event?.services?.[0]?.serviceName ? ` (${event?.services?.[0]?.serviceName})` : ''}`;
// };
export const generateEventTitle = (event: CalendarAppointment): string => {
  return event?.title || '';
};

export const alphabeticalSort = <T extends Record<string, unknown>>(
  array: T[],
  key: keyof T,
  options: {
    caseSensitive?: boolean; // Default: false (case insensitive)
    descending?: boolean; // Default: false (ascending order)
  } = {},
): T[] => {
  const { caseSensitive = false, descending = false } = options;

  // Create a copy of the array to avoid mutating the original
  return [...array].sort((a, b) => {
    let valueA: string = a[key];
    let valueB: string = b[key];

    // Handle undefined/null values
    if (valueA == null) return descending ? -1 : 1;
    if (valueB == null) return descending ? 1 : -1;

    // Convert to strings if not already
    if (typeof valueA !== 'string') valueA = String(valueA);
    if (typeof valueB !== 'string') valueB = String(valueB);

    // Case insensitive comparison by default
    if (!caseSensitive) {
      valueA = valueA.toLowerCase();
      valueB = valueB.toLowerCase();
    }

    const comparison = valueA.localeCompare(valueB);

    return descending ? -comparison : comparison;
  });
};

export const getMonthYearString = (date: Date): string => {
  return date.toLocaleString('default', { month: 'long', year: 'numeric' });
};
