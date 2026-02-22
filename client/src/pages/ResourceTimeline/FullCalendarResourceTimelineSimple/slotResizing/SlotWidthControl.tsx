import * as React from 'react';
import ControlTooltip from '../ControlTooltip';

interface SlotWidthControlProps {
  slotMinWidth: number;
  updateSlotMinWidth: (width: number) => void;
}

/**
 * SlotWidthControl Component
 *
 * Controls the width of timeline slots in FullCalendar.
 * Provides a slider to adjust the minimum width of each slot.
 */
const SlotWidthControl: React.FC<SlotWidthControlProps> = ({
  slotMinWidth,
  updateSlotMinWidth,
}) => {
  return (
    <ControlTooltip text="Controls the minimum width of each time slot in the timeline. Wider slots give more space for events.">
      <div
        className="slot-width-control"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '5px',
        }}
      >
        <label
          htmlFor="slotMinWidth"
          style={{ fontSize: '12px', whiteSpace: 'nowrap' }}
        >
          Slot Width:
          <span
            style={{
              display: 'inline-block',
              marginLeft: '3px',
              fontWeight: 'bold',
              width: '25px',
            }}
          >
            {slotMinWidth}
          </span>
        </label>
        <input
          id="slotMinWidth"
          type="range"
          min="50"
          max="200"
          step="10"
          value={slotMinWidth}
          onChange={(e) => updateSlotMinWidth(parseInt(e.target.value))}
          style={{ width: '90px' }}
        />
      </div>
    </ControlTooltip>
  );
};

export default SlotWidthControl;
