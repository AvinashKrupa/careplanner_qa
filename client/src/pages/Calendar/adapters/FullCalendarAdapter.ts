// src/adapters/FullCalendarAdapter.ts
import { toLocal } from '@/utils/dateUtils';
import { CalendarAppointment } from '../eventTypes';
import { generateEventTitle } from '../utils/calendar.utils';
import { getRandomAppointmentStatus } from '../utils/calenderEvents.utils';
import { getColorFromId } from '../utils/color.utils';
import { Staff } from '../components/User/types';

export interface FullCalendarAppointment {
  id: string;
  title: string;
  start: Date;
  end?: Date;
  resourceId?: string;
  backgroundColor?: string;
  borderColor?: string;
  extendedProps?: {
    appointmentType: string;
    staffs?: Staff[];
    timeLabel?: string;
    status?: {
      backgroundColor?: string;
      borderColor?: string;
      iconColor?: string;
      icon?: React.ComponentType<React.SVGProps<SVGSVGElement>>;
    };
    isRepeat?: boolean;
  };
}

export function formatTimeLabel(
  startDateTime: Date,
  endDateTime: Date,
  onlyTime: boolean = false,
): string {
  // Convert to local timezone

  const localStart = toLocal(startDateTime);
  const localEnd = toLocal(endDateTime);

  const formatTime = (date: Date): string => {
    let hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12; // Convert 0 to 12 for 12-hour format
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')} ${ampm}`;
  };

  const formatDate = (date: Date): string => {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${month}/${day}`;
  };

  return `${formatTime(localStart)} - ${formatTime(localEnd)} ${onlyTime ? '' : `| ${formatDate(localStart)}`}`;
}
export class FullCalendarAdapter {
  static adaptEvent(event: CalendarAppointment): FullCalendarAppointment {
    const updatedEvent = {
      id: event?.appointmentId,
      title: event.title,
      start: new Date(
        new Date(event.startDateTime).getTime() +
          new Date().getTimezoneOffset() * -60000,
      ),
      end: new Date(
        new Date(event.endDateTime).getTime() +
          new Date().getTimezoneOffset() * -60000,
      ),
      resourceId:
        typeof event.staffId === 'string'
          ? event.staffId
          : Array.isArray(event.staffId)
            ? event.staffId[0]
            : undefined,
      overlapCount: event.overlapCount,
      isLastVisible: event.isLastVisible,
      appointmentStatus: event.appointmentCompletionStatus,
      extendedProps: {
        status: getRandomAppointmentStatus(event.appointmentType),
        appointmentType: event.appointmentType,
        timeLabel: formatTimeLabel(
          new Date(event.startDateTime),
          new Date(event.endDateTime),
        ),
        borderColor:
          getColorFromId(
            event?.staffIds?.[0] ?? event?.clientIds?.[0] ?? 'random-id',
          )?.border || `var(--color-cpl-primary-blue)`,
        isRepeat: !!event?.appointmentmetadataid?.length,
        appointmentName: generateEventTitle(event),
        isCancel: event?.isCancel,
        staffs: event?.staffs || null,
      },
      ...(event.rrule && { rrule: event.rrule }),
    } as FullCalendarAppointment;

    return updatedEvent;
  }

  static adaptEvents(events: CalendarAppointment[]): FullCalendarAppointment[] {
    const adapted = events.map(FullCalendarAdapter.adaptEvent);

    // Build groups from the *original* CalendarAppointments
    events.forEach((orig, index) => {
      const adaptedEvent = adapted[index];

      if (!orig.overlapCount || !orig.allAppointmentsInGroup?.length) {
        return;
      }

      // Adapt the whole group only once per parent call
      const groupAdapted = orig.allAppointmentsInGroup.map((groupItem) =>
        FullCalendarAdapter.adaptEvent(groupItem),
      );
      // allAppointmentsInGroup: whole adapted group
      (adaptedEvent as unknown).allAppointmentsInGroup = groupAdapted;
    });

    // Sort summary "+N" events last
    adapted.sort((a, b) => {
      const aIsSummary = !!a.overlapCount && a.isLastVisible;
      const bIsSummary = !!b.overlapCount && b.isLastVisible;

      if (aIsSummary === bIsSummary) {
        return (a.start?.getTime() ?? 0) - (b.start?.getTime() ?? 0);
      }
      return aIsSummary ? 1 : -1;
    });

    return adapted;
  }
}
