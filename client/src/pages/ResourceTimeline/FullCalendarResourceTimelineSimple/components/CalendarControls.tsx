import EventStackControl from '../EventStackControl';
import SlotWidthControl from '../slotResizing/SlotWidthControl';
import { DateRange } from '../hooks/useCalendarState';

interface CalendarControlsProps {
  eventMaxStack: number;
  updateEventMaxStack: (value: number) => void;
  slotMinWidth: number;
  updateSlotMinWidth: (value: number) => void;
  dateRange: DateRange;
}

const CalendarControls = ({
  eventMaxStack,
  updateEventMaxStack,
  slotMinWidth,
  updateSlotMinWidth,
}: CalendarControlsProps): JSX.Element => {
  return (
    <div
      className="calendar-controls"
      style={{
        padding: '5px 10px',
        backgroundColor: '#f5f5f5',
        marginBottom: '5px',
        borderRadius: '4px',
        display: 'flex',
        justifyContent: 'flex-end',
        alignItems: 'center',
        gap: '15px',
      }}
    >
      <div
        style={{ fontSize: '13px', fontWeight: 'bold', marginRight: 'auto' }}
      >
        Calendar Settings
      </div>
      <EventStackControl
        eventMaxStack={eventMaxStack}
        updateEventMaxStack={updateEventMaxStack}
      />
      <SlotWidthControl
        slotMinWidth={slotMinWidth}
        updateSlotMinWidth={updateSlotMinWidth}
      />
    </div>
  );
};

export default CalendarControls;
