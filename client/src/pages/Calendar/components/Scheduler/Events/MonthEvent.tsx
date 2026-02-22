import { EventContentArg } from '@fullcalendar/core';
import EventMiniCard from './EventMiniCard';
import { CalendarAppointment } from '@/pages/Calendar/eventTypes';

export interface EventContentProps {
  eventContent: EventContentArg;
  onOpenMoreEvents: (appointments: any[], label: string) => void;
  handleEventClick: (appointment: CalendarAppointment) => void;
}

function MonthEvent({
  eventContent,
  handleEventClick,
}: EventContentProps): JSX.Element {
  const { event } = eventContent;

  return (
    <div className="w-full h-full outline-0 cursor-pointer bg-white">
      <EventMiniCard event={event} onEventClick={handleEventClick} />
    </div>
  );
}
export default MonthEvent;
