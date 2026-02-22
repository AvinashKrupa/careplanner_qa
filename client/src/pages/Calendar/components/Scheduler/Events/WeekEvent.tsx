import { EventContentArg } from '@fullcalendar/core';
import EventMiniCard from './EventMiniCard';
import { CalendarAppointment } from '@/pages/Calendar/eventTypes';

export interface EventContentProps {
  eventContent: EventContentArg;
  onOpenMoreEvents: (appointments: CalendarAppointment[]) => void;
  handleEventClick: (appointment: CalendarAppointment) => void;
}

const WeekEvent = ({
  eventContent,
  onOpenMoreEvents,
  handleEventClick,
}: EventContentProps): JSX.Element => {
  const { event } = eventContent;
  const startTime = event.start ? new Date(event.start).getTime() : 0;
  const endTime = event.end ? new Date(event.end).getTime() : 0;
  const duration = (endTime - startTime) / (1000 * 60);

  return (
    <div className="flex justify-baseline gap-1 h-full w-full bg-white">
      <EventMiniCard
        event={event}
        duration={duration}
        onOpenMoreEvents={onOpenMoreEvents}
        onEventClick={handleEventClick}
      />
    </div>
  );
};

export default WeekEvent;
