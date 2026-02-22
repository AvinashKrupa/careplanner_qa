import { RRule } from 'rrule';
import { Rrule } from '../eventTypes';
import { AppointmentFormValues } from '../components/AppointmentDialog/types';
import { IrecurringTypes } from '../components/Scheduler/types';

export const weekdays = [
  { label: 'Sunday', value: `${RRule.SU}` },
  { label: 'Monday', value: `${RRule.MO}` },
  { label: 'Tuesday', value: `${RRule.TU}` },
  { label: 'Wednesday', value: `${RRule.WE}` },
  { label: 'Thursday', value: `${RRule.TH}` },
  { label: 'Friday', value: `${RRule.FR}` },
  { label: 'Saturday', value: `${RRule.SA}` },
];

export const frequencyOption = [
  { label: 'Day', value: `daily` },
  { label: 'Week', value: `weekly` },
  { label: 'Month', value: `monthly` },
];
export const freqMap: Record<string, string> = {
  daily: 'daily',
  weekly: 'weekly',
  monthly: 'monthly',
};

export const getRruleObject = (values: AppointmentFormValues): Rrule => {
  const rruleObject: Record<string, unknown> | undefined = {
    freq: values.recurrenceFrequency,
    interval: values.recurrenceInterval || 1,
    dtstart: new Date(values.startDateTime).toISOString(),
    ...(values.endCondition === 'until' &&
      values.recurrenceEndDate && {
        until: new Date(values.recurrenceEndDate).toISOString(),
      }),
    ...(values.endCondition === 'count' &&
      values.recurrenceCount && {
        count: values.recurrenceCount,
      }),
    ...(values.recurrenceDays.length && {
      byweekday: values.recurrenceDays,
    }),
  };
  if (values.recurrenceFrequency === 'monthly') {
    if (values.monthlyOption === 'day' && values.bymonthday) {
      rruleObject.bymonthday = parseInt(values.bymonthday, 10);
    } else if (
      values.monthlyOption === 'weekday' &&
      values.bysetpos &&
      values.byweekday
    ) {
      rruleObject.bysetpos = parseInt(values.bysetpos, 10);
      rruleObject.byweekday = [values.byweekday];
      // rruleObject.byweekday = RRule[values.byweekday.toUpperCase()];
    }
  }
  return rruleObject;
};

export const recurringTypes: IrecurringTypes[] = [
  {
    label: 'This Appointment',
    value: 'this',
    description: 'You are editing this appointment.',
  },
  {
    label: 'This and following appointments',
    value: 'thisandfollowing',
    description: 'You are editing this and all following appointments.',
  },
  {
    label: 'All appointments',
    value: 'entireseries',
    description: 'You are editing all appointments in the series.',
  },
];
