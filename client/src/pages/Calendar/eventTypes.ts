import { ReactNode } from 'react';
import { EditRType } from './components/Scheduler/types';
import { AppointmentType } from './components/AppointmentDialog/types';

// src/types/EventTypes.ts

export interface AppointmentClientAuthorization {
  clientId?: string;
  clientAuthorizationId?: string;
  clientName?: string;
  authorizationgroupserviceid?: string | number;
}
export interface CalendarAppointment {
  appointmentCompletionStatus: string;
  allAppointmentsInGroup: CalendarAppointment[];
  appointmentType: AppointmentType;
  appointmentId?: string;
  clientId?: string;
  status?: string;
  service?: string;
  services?: { serviceId: string; serviceName?: string }[];
  location?: string;
  fTesting?: string;
  recipientId?: string;
  rec?: string;
  title: string;
  appointmentName?: string;
  startDateTime: Date | string;
  endDateTime?: Date | string;
  staffId?: string[];
  staffName?: string[];
  client?: string[];
  clientName?: string;
  clientIds?: string[];
  staffIds?: string[];
  serviceId?: string;
  statusId?: string;
  isActive?: boolean;
  appointmentmetadataid?: string;
  organizationId?: string;
  notes?: string;
  bbb?: string;
  cac?: string;
  overlapCount?: number;
  staffs?: { staffId?: string; staffName: string; id?: string }[];
  clients?: { clientId?: string; clientName: string; id?: string }[];
  isLastVisible?: boolean;
  rrule?: Rrule;
  duration?: string;
  isRecurring?: boolean;
  extendedProps?: IextendedProps;
  start?: Date | string;
  appointmentMetaData?: Rrule;
  id?: string;
  appointmentMetaDatas?: Rrule[];
  editRType?: EditRType;
  clientAuthorizationIds?: AppointmentClientAuthorization[];
  startPoint?: string;
  startingPoint?: string;
  destination?: string;
  totalDistance?: string;
  reason?: string;
  unavailableType?: 'Staff' | 'Client';
  isCancel?: boolean;
  isAbaHr?: boolean;
  isSubstitute?: boolean;
  isFaceToFace?: boolean;
}

export interface Rrule {
  freq?: string;
  frequency?: string;
  interval?: number;
  dtstart?: string;
  until?: string;
  count?: number;
  byweekday?: string[];
  daysOfWeek?: string[];
  bymonthday?: number | string;
  bysetpos?: number;
  byMonthDay?: number[];
  byDay?: string[];
  recurrenceFrequency?: string;
  recurrenceInterval?: number;
  startDateTime?: string | Date;
  endCondition?: 'until' | 'count';
  recurrenceEndDate?: string | Date;
  recurrenceCount?: number;
  recurrenceDays?: string[];
  monthlyOption?: 'day' | 'weekday';
  appointmentMetaDataId?: string;
}

export interface CalendarResource {
  id: string;
  title: string;
  color: string;
}

export interface IEventcardProps {
  event: CalendarAppointment;
}

export interface IextendedProps {
  isRepeat: boolean;
  appointmentType?: AppointmentType;
  timeLabel?: string;
  borderColor?: string;
  staffName?: string;
  clientName?: string;
  backgroundColor?: string;
  status?: AppointmentVisualInfo;
  allAppointmentsInGroup?: CalendarAppointment[];
  overlapCount?: number;
  isLastVisible?: boolean;
}

export type AppointmentStatus =
  | 'success'
  | 'pending'
  | 'notStarted'
  | 'withErrors';

export interface AppointmentVisualInfo {
  type: AppointmentStatus;
  icon?: string | ReactNode | SVGAElement;
  iconColor?: string;
  description: string;
  backgroundColor?: string;
  borderColor?: string;
}

export interface IgetIconStyleByDuration {
  iconSize: number;
  iconPadding: string;
  fontSize: string;
  isShort?: boolean;
}
