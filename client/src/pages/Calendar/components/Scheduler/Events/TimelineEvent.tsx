import type { FC } from 'react';
import type { EventContentArg } from '@fullcalendar/core';
import { format } from 'date-fns';

interface TimelineEventProps {
  eventContent: EventContentArg;
}

const TimelineEvent: FC<TimelineEventProps> = ({ eventContent }) => {
  const { event } = eventContent;
  const startTime = format(event.start!, 'h:mm a');
  const endTime = event.end ? format(event.end, 'h:mm a') : '';

  return (
    <div
      className="flex items-center h-full w-full px-2 text-sm"
      style={{
        backgroundColor: event.backgroundColor,
        color: event.textColor || '#ffffff',
      }}
    >
      <div className="flex flex-col justify-center overflow-hidden">
        <div className="font-medium truncate">{event.title}</div>
        <div className="text-xs opacity-90">
          {startTime} - {endTime}
        </div>
      </div>
    </div>
  );
};

export default TimelineEvent;
