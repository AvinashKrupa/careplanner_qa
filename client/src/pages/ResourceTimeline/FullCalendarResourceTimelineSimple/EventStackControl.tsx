import * as React from 'react';
import ControlTooltip from './ControlTooltip';

interface EventStackControlProps {
  eventMaxStack: number;
  updateEventMaxStack: (value: number) => void;
}

/**
 * EventStackControl Component
 *
 * Controls how many events can stack on top of each other in FullCalendar.
 * Provides a slider to adjust the maximum number of stacked events before showing "+X more" links.
 */
const EventStackControl: React.FC<EventStackControlProps> = ({
  eventMaxStack,
  updateEventMaxStack,
}) => {
  return (
    <ControlTooltip text="Controls how many events can stack on top of each other. Set to a smaller number to see '+X more' links.">
      <div
        className="event-stack-control"
        style={{ display: 'flex', alignItems: 'center', gap: '5px' }}
      >
        <label
          htmlFor="eventMaxStack"
          style={{ fontSize: '12px', whiteSpace: 'nowrap' }}
        >
          Stack:
          <span
            style={{
              display: 'inline-block',
              marginLeft: '3px',
              fontWeight: 'bold',
              width: '16px',
            }}
          >
            {eventMaxStack}
          </span>
        </label>
        <input
          id="eventMaxStack"
          type="range"
          min="1"
          max="10"
          value={eventMaxStack}
          onChange={(e) => updateEventMaxStack(parseInt(e.target.value))}
          style={{ width: '90px' }}
        />
      </div>
    </ControlTooltip>
  );
};

export default EventStackControl;
