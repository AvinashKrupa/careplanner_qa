import { EventContentArg } from '@fullcalendar/core';
import EventMiniCard from './EventMiniCard';
import { CalendarAppointment } from '@/pages/Calendar/eventTypes';

export interface EventContentProps {
  eventContent: EventContentArg;
  handleEventClick: (appointment: CalendarAppointment) => void;
  onOpenMoreEvents?: (appointments: CalendarAppointment[]) => void;
}

function DayEvent({
  eventContent,
  handleEventClick,
  onOpenMoreEvents,
}: EventContentProps): JSX.Element {
  const { event } = eventContent;

  const startTime = event.start ? new Date(event.start).getTime() : 0;
  const endTime = event.end ? new Date(event.end).getTime() : 0;
  const duration = (endTime - startTime) / (1000 * 60);

  return (
    <EventMiniCard
      event={event}
      duration={duration}
      onEventClick={handleEventClick}
      onOpenMoreEvents={onOpenMoreEvents}
    />
  );
}
export default DayEvent;
