import { FC, ReactNode } from 'react';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { CheckIcon, ChevronDown, ChevronUp } from 'lucide-react';

interface TimeRangeSelectorProps {
  timeRange: {
    from: string;
    to: string;
  };
  onChange: (field: 'from' | 'to', value: string) => void;
  isExpanded: boolean;
  onToggle: () => void;
}

export const TimeRangeSelector: FC<TimeRangeSelectorProps> = ({
  timeRange,
  onChange,
  isExpanded,
  onToggle,
}) => {
  const generateTimeOptions = (): ReactNode[] => {
    const times = [];
    for (let i = 0; i < 24; i++) {
      const hour24 = i.toString().padStart(2, '0');
      const hour12 = i === 0 ? 12 : i > 12 ? i - 12 : i;
      const ampm = i < 12 ? 'AM' : 'PM';
      const display = `${hour12}:00 ${ampm}`;
      const value = `${hour24}:00`;

      times.push(
        <SelectItem
          key={value}
          value={value}
          selectIndicator={<CheckIcon className="size-4" />}
        >
          {display}
        </SelectItem>,
      );
    }
    return times;
  };

  return (
    <div className="mb-6 border-b border-gray-200 border-dotted pb-6">
      <button
        onClick={onToggle}
        className="flex items-center gap-2 text-sm font-semibold text-gray-900 hover:text-gray-700 mb-3 justify-between w-full"
      >
        <div>Select Time</div>
        {isExpanded ? (
          <ChevronUp className="w-4 h-4" />
        ) : (
          <ChevronDown className="w-4 h-4" />
        )}
      </button>
      {isExpanded && (
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <Label
              htmlFor="from-time"
              className="text-xs text-cpl-secondary-grey-very-dark mb-1 block"
            >
              From
            </Label>
            <Select
              value={timeRange.from}
              onValueChange={(time) => onChange('from', time)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select time" />
              </SelectTrigger>
              <SelectContent>{generateTimeOptions()}</SelectContent>
            </Select>
          </div>
          <div className="text-gray-400 mt-6">—</div>
          <div className="flex-1">
            <Label
              htmlFor="to-time"
              className="text-xs text-cpl-secondary-grey-very-dark mb-1 block"
            >
              To
            </Label>
            <Select
              value={timeRange.to}
              onValueChange={(time) => onChange('to', time)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select time" />
              </SelectTrigger>
              <SelectContent>{generateTimeOptions()}</SelectContent>
            </Select>
          </div>
        </div>
      )}
    </div>
  );
};
