import type { FC } from 'react';
import WeekdayToggle from './WeekdayToggle';
import { CalendarView } from '../Scheduler/types';

interface SchedulerLabelProps {
  currentView: CalendarView;
  dateRange: { start: Date; end: Date };
  setHideWeekends: (hide: boolean) => void;
}

export const SchedulerLabel: FC<SchedulerLabelProps> = ({
  dateRange,
  currentView,
  setHideWeekends,
}) => {
  return (
    <div
      className="w-full h-[36px] 
      border border-solid border-[#f5f5f5] flex items-center justify-between p-1 bg-white"
    >
      {/* Center Section: Dynamic Calendar Title */}
      <div className="text-lg font-semibold">{`${dateRange?.start?.toLocaleDateString()} - ${dateRange.end.toLocaleDateString()}`}</div>

      {/* Right Section: View Selector Dropdown and View Type Buttons */}
      <div className="flex items-center gap-2">
        {currentView !== 'resourceTimelineDay' &&
          currentView !== 'timeGridDay' &&
          currentView !== 'listDay' && (
            <WeekdayToggle setHideWeekends={setHideWeekends} />
          )}
      </div>
    </div>
  );
};
