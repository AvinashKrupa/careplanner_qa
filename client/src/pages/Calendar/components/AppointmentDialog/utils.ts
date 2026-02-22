import { FieldValues, UseFormSetValue } from 'react-hook-form';
import { CalendarAppointment, Rrule } from '../../eventTypes';
import {
  AppointmentFormValues,
  AppointmentType,
  FilterCriteria,
  IClientAuthorizationServices,
  IRecurringFieldsInitialValues,
  Service,
} from './types';
import { format } from 'date-fns';
import { toLocal } from '@/utils/dateUtils';

export const mergeDateAndTime = (date: Date, time: Date): Date => {
  const merged = new Date(date);
  merged.setHours(time.getHours());
  merged.setMinutes(time.getMinutes());
  merged.setSeconds(0);
  merged.setMilliseconds(0);
  return new Date(merged);
};

export const getDuration = (startTime: Date, endTime: Date): string => {
  if (
    !(startTime instanceof Date) ||
    isNaN(startTime.getTime()) ||
    !(endTime instanceof Date) ||
    isNaN(endTime.getTime())
  ) {
    return 'Invalid date input';
  }

  const diffMs = endTime.getTime() - startTime.getTime();
  const minutes = Math.floor(diffMs / 60000);

  if (minutes <= 0) return 'Invalid time range';

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (hours >= 1) {
    return `${hours} Hour${hours > 1 ? 's' : ''}${remainingMinutes > 0 ? ` ${remainingMinutes} Min` : ''}`;
  }

  return `${minutes} Min`;
};
export const getDurationHHMM = (startTime: Date, endTime: Date): string => {
  if (
    !startTime ||
    !endTime ||
    isNaN(startTime.getTime()) ||
    isNaN(endTime.getTime())
  ) {
    return 'Invalid date input';
  }

  const totalMinutes = Math.floor(
    (endTime.getTime() - startTime.getTime()) / 60000,
  );
  if (totalMinutes <= 0) return 'Invalid time range';

  const hours = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
  const minutes = String(totalMinutes % 60).padStart(2, '0');

  return `${hours}:${minutes}`;
};

export const getAppointmentInitialValue = (
  appointment: CalendarAppointment,
): AppointmentFormValues => {
  const start = appointment?.startDateTime
    ? new Date(appointment.startDateTime)
    : new Date();
  const end = appointment?.endDateTime
    ? new Date(appointment.endDateTime)
    : new Date(Date.now() + 3600000);

  return {
    appointmentInfo: {
      staffName: Array.isArray(appointment?.staffs)
        ? appointment.staffs
            .filter((s) => s?.staffId != null && !!s?.staffName)
            .map((s) => ({
              id: s.staffId,
              staffName: s.staffName,
            }))
        : [],
      client: Array.isArray(appointment?.clients)
        ? appointment.clients
            .filter((c) => c?.clientId != null && !!c?.clientName)
            .map((c) => ({
              id: c.clientId,
              clientName: c.clientName,
            }))
        : [],
      startDate: start,
      startTime: new Date(1970, 0, 1, start.getHours(), start.getMinutes()),
      endTime: new Date(1970, 0, 1, end.getHours(), end.getMinutes()),
      isRecurring: !!appointment?.appointmentmetadataid,
      status: appointment?.statusId || '',
      service: appointment?.serviceId || '',
      title: appointment?.title || '',
      location: appointment?.location || '',
      notes: appointment?.notes || '',
      ...getRecurringFieldsInitialValues(appointment),
    },
    verification: {
      clientVerifications: [],
      staffVerifications: [],
    },
    // documents: {
    //   fileName: '',
    //   fileType: '',
    // },
    // supervision: {
    //   supervisorName: '',
    //   notes: '',
    // },
    // billing: {
    //   serviceCost: '',
    //   tax: '',
    // },
  };
};

export const getRecurringFieldsInitialValues = (
  appointment: CalendarAppointment,
): IRecurringFieldsInitialValues => {
  const [{ frequency, interval, daysOfWeek, byMonthDay = 0, until, count }] =
    appointment?.appointmentMetaDatas || [{}];
  return {
    recurrenceFrequency: frequency?.toLocaleLowerCase() ?? 'weekly',
    recurrenceInterval: interval ?? 1,
    recurrenceDays: daysOfWeek ?? [],
    recurrenceEndDate: until ?? '',
    endCondition: count > 0 ? 'count' : 'until',
    recurrenceCount: count ?? 1,
    monthlyOption: byMonthDay >= 0 ? 'day' : 'weekday',
    bymonthday: byMonthDay ?? 1,
  };
};

export function getRecurrenceDescription(values: {
  recurrenceFrequency?: string;
  recurrenceInterval?: number;
  recurrenceDays?: string[];
  monthlyOption?: 'day' | 'weekday';
  bymonthday?: string | number;
  bysetpos?: string;
  byweekday?: string;
  endCondition?: string;
  recurrenceEndDate?: Date | string;
  recurrenceCount?: number;
}): string {
  if (!values?.recurrenceFrequency) return 'No recurrence';

  const freq = values.recurrenceFrequency.toLowerCase();
  const interval = values.recurrenceInterval || 1;
  const intervalText = interval > 1 ? `${interval} ` : '';

  // Handle end conditions
  let endText = '';
  if (values.endCondition === 'until' && values.recurrenceEndDate) {
    const endDate = new Date(values.recurrenceEndDate);
    endText = ` until ${endDate.toLocaleDateString()}`;
  } else if (values.endCondition === 'count' && values.recurrenceCount) {
    endText = ` for ${values.recurrenceCount} occurrence${values.recurrenceCount > 1 ? 's' : ''}`;
  }

  switch (freq) {
    case 'daily':
      return `Every ${intervalText}day${endText}`;

    case 'weekly':
      if (values.recurrenceDays?.length) {
        const dayMap: Record<string, string> = {
          MO: 'Monday',
          TU: 'Tuesday',
          WE: 'Wednesday',
          TH: 'Thursday',
          FR: 'Friday',
          SA: 'Saturday',
          SU: 'Sunday',
        };

        const dayNames = values.recurrenceDays.map((day) => dayMap[day] || day);
        let dayList: string = dayNames.join(', ');

        if (dayNames.length > 2) {
          const lastDay = dayNames.pop();
          dayList = `${dayNames.join(', ')}, and ${lastDay}`;
        }

        return `${interval > 1 ? 'Every ' + interval + ' weeks on ' : 'Weekly on '}${dayList}${endText}`;
      }
      return `${interval > 1 ? 'Every ' + interval + ' weeks' : 'Weekly'}${endText}`;

    case 'monthly':
      if (values.monthlyOption === 'day' && values.bymonthday) {
        return `Monthly on day ${values.bymonthday}${endText}`;
      } else if (
        values.monthlyOption === 'weekday' &&
        values.bysetpos &&
        values.byweekday
      ) {
        const posMap: Record<string, string> = {
          '1': 'first',
          '2': 'second',
          '3': 'third',
          '4': 'fourth',
          '-1': 'last',
        };

        const dayMap: Record<string, string> = {
          MO: 'Monday',
          TU: 'Tuesday',
          WE: 'Wednesday',
          TH: 'Thursday',
          FR: 'Friday',
          SA: 'Saturday',
          SU: 'Sunday',
        };

        const position = posMap[values.bysetpos] || `${values.bysetpos}th`;
        const dayName = dayMap[values.byweekday] || values.byweekday;

        return `Monthly on the ${position} ${dayName}${endText}`;
      }
      return `${interval > 1 ? 'Every ' + interval + ' months' : 'Monthly'}${endText}`;

    case 'yearly':
      return `${interval > 1 ? 'Every ' + interval + ' years' : 'Yearly'}${endText}`;

    default:
      return 'Custom recurrence';
  }
}

export const weekKeys = [1, 2, 3, 4, -1];

export const resetRecurringFields = (
  values: IRecurringFieldsInitialValues,
  setValue: UseFormSetValue<AppointmentFormValues>,
): void => {
  Object.entries(values).forEach(([key, value]) => {
    setValue(key, value); // 'as any' to satisfy TS
  });
};

export const getappointmentMetaDataPayload = ({ appointment }): Rrule => {
  const { freq, until, interval, byweekday, count, bymonthday, bysetpos } =
    appointment?.rrule;
  return {
    ...(freq && {
      frequency: freq.charAt(0).toUpperCase() + freq.slice(1),
    }),
    ...(interval && { interval: interval }),
    ...(count && { count: count }),
    ...(until && { until: until }),
    ...(!weekKeys.includes(bysetpos) && byweekday && { daysOfWeek: byweekday }),
    ...(bymonthday && { byMonthDay: [bymonthday] }),
    ...(weekKeys.includes(bysetpos) &&
      byweekday && { byDay: [`${bysetpos}${byweekday[0]}`] }),
  };
};

export const formatAppointmentRange = (
  startDateTime: Date,
  endDateTime: Date,
): string => {
  const start = toLocal(startDateTime);
  const end = toLocal(endDateTime);

  const startMeridian = format(start, 'aaa');
  const endMeridian = format(end, 'aaa');

  if (startMeridian === endMeridian) {
    // If same AM/PM, show meridian only once at the end
    return `${format(start, 'EEE, MMM do hh:mm')} - ${format(end, 'hh:mm aa')}`;
  } else {
    // If different AM/PM, show meridian for both times
    return `${format(start, 'EEE, MMM do hh:mm aa')} - ${format(end, 'hh:mm aa')}`;
  }
};

export const hasMetadataChanged = (meta1: Rrule, meta2: Rrule): boolean => {
  // Keys we want to check
  const keysToCheck = Object.keys(meta2) || [];

  for (const key of keysToCheck) {
    const val1 = meta1?.[key];
    const val2 = meta2?.[key];

    if (key === 'until') {
      // Compare dates (ignore milliseconds & format differences)
      if (val1 && val2) {
        if (
          toLocal(new Date(val1)).getTime() !==
          toLocal(new Date(val2)).getTime()
        ) {
          return true;
        }
      } else if (val1 !== val2) {
        return true;
      }
    } else if (key === 'daysOfWeek') {
      const arr1 = Array.isArray(val1) ? [...val1].sort() : [];
      const arr2 = Array.isArray(val2) ? [...val2].sort() : [];
      if (arr1.length !== arr2.length) return true;
      for (let i = 0; i < arr1.length; i++) {
        if (arr1[i] !== arr2[i]) return true;
      }
    } else {
      if (val1 !== val2) {
        return true;
      }
    }
  }

  return false;
};

export type DirtyFields<T> = Partial<Record<keyof T, boolean>>;

export const isRecurrenceChanged = <TFieldValues extends FieldValues>(
  dirtyFields: DirtyFields<TFieldValues>,
): boolean => {
  const fields: (keyof TFieldValues)[] = [
    'recurrenceInterval',
    'recurrenceFrequency',
    'recurrenceDays',
    'monthlyOption',
    'bymonthday',
    'bysetpos',
    'byweekday',
    'endCondition',
    'recurrenceEndDate',
    'recurrenceCount',
  ] as (keyof TFieldValues)[];

  return fields.some((field) => Boolean(dirtyFields[field]));
};

export const allTabConfigs = [
  { value: 'appointmentInfo', label: 'Appointment Info' },
  { value: 'verification', label: 'Verification' },
  { value: 'documents', label: 'Documents' },
  { value: 'supervision', label: 'Supervision' },
  { value: 'billing', label: 'Billing' },
];

export const base64ToFile = (
  base64String: string,
  fileName: string = 'image.png',
  fileType?: string, // auto-detect if not provided
): File => {
  try {
    // Extract mime type if present
    const matches = base64String.match(/^data:(.+);base64,(.*)$/);
    const mime =
      fileType || (matches ? matches[1] : 'application/octet-stream');
    const data = matches ? matches[2] : base64String;

    // Decode base64
    const byteCharacters = atob(data);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }

    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: mime });

    return new File([blob], fileName, { type: mime });
  } catch (error) {
    console.error('Error converting base64 to file:', error);
    throw new Error('Failed to process base64');
  }
};

// 'fileLikeData' can be Uint8Array, ArrayBuffer, or Blob
export const convertToBase64 = (fileLikeData: ArrayBuffer): string => {
  // Convert ArrayBuffer to base64
  let binary = '';
  const bytes = new Uint8Array(fileLikeData);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64String = btoa(binary);

  // prepend MIME type since your API gives `image/png`
  const dataUrl = `data:image/png;base64,${base64String}`;
  return dataUrl;
};

export const getAppointmentType = (
  appointment: CalendarAppointment,
  staffNames: { id: string; staffName: string }[],
  clientNames?: { id: string; clientName: string }[],
  appointmentType?: AppointmentType,
): AppointmentType => {
  const types = ['Service', 'Non-Service'];
  if (types.includes(appointmentType)) {
    if (staffNames?.length > 0 && clientNames?.length > 0) {
      return 'Service';
    } else if (staffNames?.length > 0 || clientNames?.length > 0) {
      return 'Non-Service';
    }
  } else if (appointmentType) {
    return appointmentType;
  } else if (appointment?.appointmentType) {
    return appointment?.appointmentType;
  } else return null;
};

export const isWithinRange = (
  d: Date,
  startISO: string,
  endISO: string,
): boolean => {
  const day = new Date(d);
  day.setHours(0, 0, 0, 0);

  const start = new Date(startISO);
  start.setHours(0, 0, 0, 0);

  const end = new Date(endISO);
  end.setHours(23, 59, 59, 999);

  return start <= day && day <= end;
};

export function uniqueServices(items): Service[] {
  const map = new Map<string, Service>();
  for (const item of items) {
    for (const s of item.services || []) {
      if (!map.has(s.serviceId))
        map.set(s.serviceId, {
          serviceId: s.serviceId,
          serviceName: s.serviceName,
        });
    }
  }
  return Array.from(map.values());
}

export function filterAuthorizations(
  items: IClientAuthorizationServices[],
  criteria: FilterCriteria,
): IClientAuthorizationServices[] {
  const { serviceIds, date } = criteria;

  // Precompute sets for quick lookups
  const serviceSet =
    Array.isArray(serviceIds) && serviceIds.length ? new Set(serviceIds) : null;

  // Short-circuit early if no filters are provided
  if (!serviceSet && !date) return items;

  return items.filter((item) => {
    // ✅ Match by service ID (if provided)
    const matchesService = serviceSet
      ? Array.isArray(item.services) &&
        item.services.some((s) => serviceSet.has(s.serviceId))
      : true;

    return matchesService;
  });
}

export const buildAppointmentPayloadByType = (
  type: AppointmentType,
  basePayload: CalendarAppointment,
  appointmentFormValues: AppointmentFormValues['appointmentInfo'],
): CalendarAppointment => {
  const selectedStaffArr = appointmentFormValues.staffName || [];
  const selectedClientArr = appointmentFormValues.client || [];

  const staffIds = selectedStaffArr.map((s) => s.id);
  const clientIds = selectedClientArr.map((c) => c.id);

  switch (type) {
    case 'Service':
    case 'Non-Service':
      return {
        ...basePayload,
        staffIds,
        staffs: selectedStaffArr,
        clientIds: clientIds,
        clients: selectedClientArr,
        serviceId: appointmentFormValues?.service?.length
          ? appointmentFormValues?.service
          : null,
        statusId: appointmentFormValues?.status?.length
          ? appointmentFormValues.status
          : null,
        clientAuthorizationIds: appointmentFormValues.clientAuthorizationIds,
        location: appointmentFormValues.location || '',
      };
    case 'Break Time':
      return {
        ...basePayload,
        staffIds,
        staffs: selectedStaffArr,
      };
    case 'Drive Time':
      return {
        ...basePayload,
        staffIds,
        staffs: selectedStaffArr,
        startingPoint: appointmentFormValues.startingPoint || '',
        destination: appointmentFormValues.destination || '',
        totalDistance: appointmentFormValues.totalDistance || '',
      };
    case 'Unavailable':
      return {
        ...basePayload,
        ...(appointmentFormValues?.unavailableType === 'Staff' && {
          staffIds: staffIds,
          staffs: selectedStaffArr,
        }),
        ...(appointmentFormValues?.unavailableType === 'Client' && {
          clientIds: clientIds,
          clients: selectedClientArr,
        }),
        unavailableType: appointmentFormValues.unavailableType || 'Staff',
      };
    default:
      return basePayload;
  }
};

export const getBaseDate = (time: Date): Date => {
  if (time instanceof Date && !Number.isNaN(time.getTime())) {
    return new Date(time); // clone safe date
  }

  return new Date(); // fallback to today
};
