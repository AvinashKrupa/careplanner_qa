import { CalendarAppointment } from '../../eventTypes';
import {
  AppointmentFormValues,
  AppointmentType,
  IRecurringFieldsInitialValues,
} from './types';
import { mergeDateAndTime } from './utils';

export const stepFields = {
  appointmentInfo: [
    'staffName',
    'client',
    'startDate',
    'startTime',
    'endTime',
    'isRecurring',
    'status',
    'service',
    'title',
    'location',
    'notes',
  ],
  verification: ['clientVerifications', 'staffVerifications'],
  documents: ['fileName', 'fileType'],
  supervision: ['supervisorName', 'notes'],
  billing: ['serviceCost', 'tax'],
};

// Default values for react-hook-form
export const defaultValues = {
  appointmentInfo: {
    staffName: [],
    client: [],
    startDate: '',
    startTime: '',
    endTime: '',
    isRecurring: false,
    status: '',
    service: '',
    title: '',
    location: '',
    notes: '',
    clientAuthorizationIds: null,
    isAbaHr: false,
    isSubstitute: false,
    isFaceToFace: false,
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
  billing: {
    clients: [], // Will be populated from API or authorization selection
  },
  // billing: {
  //   serviceCost: '',
  //   tax: '',
  // },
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

const getBaseAppointmentDefaults = (
  appointment: CalendarAppointment,
  appointmentType?: AppointmentType,
): CalendarAppointment => {
  const start = appointment?.startDateTime
    ? new Date(appointment.startDateTime)
    : new Date();

  const end = appointment?.endDateTime
    ? new Date(appointment.endDateTime)
    : new Date(Date.now() + 3600000);

  return {
    title: appointment?.title || '',
    startDate: start,
    startTime: new Date(1970, 0, 1, start.getHours(), start.getMinutes()),
    endTime: new Date(1970, 0, 1, end.getHours(), end.getMinutes()),
    isRecurring: !!appointment?.appointmentmetadataid,
    appointmentType:
      appointment?.appointmentType || appointmentType || 'Service',
    notes: appointment?.notes || '',
    status: appointment?.statusId || '',

    ...getRecurringFieldsInitialValues(appointment),
  };
};

// ----- SERVICE -----
const getServiceDefaults = (
  appointment: CalendarAppointment,
): CalendarAppointment => ({
  staffName: Array.isArray(appointment?.staffs)
    ? appointment.staffs
        .filter((s) => s?.staffId && s?.staffName)
        .map((s) => ({ id: s.staffId, staffName: s.staffName }))
    : [],
  client: Array.isArray(appointment?.clients)
    ? appointment.clients
        .filter((c) => c?.clientId && c?.clientName)
        .map((c) => ({ id: c.clientId, clientName: c.clientName }))
    : [],
  location: appointment?.location || '',
  service: appointment?.serviceId || '',
  ...(appointment?.appointmentType === 'Service' && {
    clientAuthorizationIds: appointment?.clientAuthorizationIds || null,
  }),
});

// ----- DRIVE -----
const getDriveDefaults = (
  appointment: CalendarAppointment,
): CalendarAppointment => ({
  startingPoint: appointment?.startingPoint || '',
  destination: appointment?.destination || '',
  totalDistance: appointment?.totalDistance || '',
  staffName: Array.isArray(appointment?.staffs)
    ? appointment.staffs
        .filter((s) => s?.staffId && s?.staffName)
        .map((s) => ({ id: s.staffId, staffName: s.staffName }))
    : [],
});

// ----- BREAK TIME -----
const getBreakDefaults = (
  appointment: CalendarAppointment,
): CalendarAppointment => ({
  staffName: Array.isArray(appointment?.staffs)
    ? appointment.staffs
        .filter((s) => s?.staffId && s?.staffName)
        .map((s) => ({ id: s.staffId, staffName: s.staffName }))
    : [],
  notes: appointment?.notes || '',
});

// ----- UNAVAILABLE -----
const getUnavailableDefaults = (
  appointment: CalendarAppointment,
): CalendarAppointment => ({
  unavailableType: appointment?.unavailableType || 'Staff',
  staffName: Array.isArray(appointment?.staffs)
    ? appointment.staffs
        .filter((s) => s?.staffId && s?.staffName)
        .map((s) => ({ id: s.staffId, staffName: s.staffName }))
    : [],
  client: Array.isArray(appointment?.clients)
    ? appointment.clients
        .filter((c) => c?.clientId && c?.clientName)
        .map((c) => ({ id: c.clientId, clientName: c.clientName }))
    : [],
});

const getTypeSpecificDefaults = (
  type: AppointmentType,
  appointment: CalendarAppointment,
): CalendarAppointment => {
  switch (type) {
    case 'Service':
    case 'Non-Service':
      return getServiceDefaults(appointment);

    case 'Drive Time':
      return getDriveDefaults(appointment);

    case 'Break Time':
      return getBreakDefaults(appointment);

    case 'Unavailable':
      return getUnavailableDefaults(appointment);

    default:
      return null;
  }
};

export const getAppointmentDefaultValues = (
  appointment: CalendarAppointment,
  appointmentType?: AppointmentType,
): AppointmentFormValues => {
  const base = getBaseAppointmentDefaults(appointment, appointmentType);
  const type = appointment?.appointmentType || appointmentType || 'Service';
  const typeDefaults = getTypeSpecificDefaults(type, appointment);

  const appointmentInfo = {
    ...base,
    ...typeDefaults,
    isAbaHr: appointment?.isAbaHr ?? false,
    isSubstitute: appointment?.isSubstitute ?? false,
    isFaceToFace: appointment?.isFaceToFace ?? false,
  };

  // Create staff verification entries for each staff based on IStaffVerificationDetails
  const staffVerifications = Array.isArray(appointment?.staffs)
    ? appointment.staffs
        .filter((s) => s?.staffId != null && !!s?.staffName)
        .map((s) => ({
          staffId: s.staffId,
          staffName: s.staffName,
          isCompleted: false,
          startTime: mergeDateAndTime(
            new Date(appointment.startDateTime),
            new Date(appointmentInfo.startTime),
          ),
          endTime: mergeDateAndTime(
            new Date(appointment.startDateTime),
            new Date(appointmentInfo.endTime),
          ),
          earningCode: '',
          signature: '',
          staffverificationid: '',
          location: {
            latitude: 0,
            longitude: 0,
          },
          locationDateTime: '',
          earningDetails: [],
        }))
    : [];

  // Create client verification entries for each client based on IClientVerificationData
  const clientVerifications = Array.isArray(appointment?.clients)
    ? appointment.clients
        .filter((c) => c?.clientId != null && !!c?.clientName)
        .map((c) => ({
          clientId: c.clientId,
          clientName: c.clientName,
          isNoShow: false,
          signature: '',
        }))
    : [];

  return {
    appointmentInfo,
    verification: {
      clientVerifications,
      staffVerifications,
    },
  };
};

// Add a type for the return value
export type FieldsConfigKeys = keyof typeof defaultValues;
export type FieldsConfigReturn = string[];

export const getFieldsConfig = (tab: string): FieldsConfigReturn => {
  switch (tab) {
    case 'appointmentInfo':
      return Object.keys(defaultValues.appointmentInfo);
    case 'verification':
      return Object.keys(defaultValues.verification);
    // case 'documents':
    //   return Object.keys(defaultValues.documents);
    // case 'supervision':
    //   return Object.keys(defaultValues.supervision);
    // case 'billing':
    //   return Object.keys(defaultValues.billing);
    default:
      return [];
  }
};
export function isAnyFieldDirty(dirtyFields: Record<string, unknown>): boolean {
  if (!dirtyFields) return false;
  if (typeof dirtyFields !== 'object') return !!dirtyFields;
  return Object.values(dirtyFields).some((value) =>
    typeof value === 'object' ? isAnyFieldDirty(value) : !!value,
  );
}
