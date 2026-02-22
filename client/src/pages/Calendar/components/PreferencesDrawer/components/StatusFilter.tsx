import { FC } from 'react';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface StatusFilterProps {
  status: {
    incomplete: boolean;
    excludeCancelled: boolean;
    completed: boolean;
  };
  onChange: (field: keyof StatusFilterProps['status'], value: boolean) => void;
  isExpanded: boolean;
  onToggle: () => void;
}

export const StatusFilter: FC<StatusFilterProps> = ({
  status,
  onChange,
  isExpanded,
  onToggle,
}) => {
  return (
    <div className="mb-6 border-b border-gray-200 border-dotted pb-6">
      <button
        onClick={onToggle}
        className="flex items-center gap-2 text-sm font-semibold text-gray-900 hover:text-gray-700 mb-3 justify-between w-full"
      >
        <div>Status</div>
        {isExpanded ? (
          <ChevronUp className="w-4 h-4" />
        ) : (
          <ChevronDown className="w-4 h-4" />
        )}
      </button>

      {isExpanded && (
        <div className="space-y-3">
          {/* Incomplete */}
          <div className="flex items-center space-x-2">
            <Checkbox
              id="incomplete"
              checked={status.incomplete}
              onCheckedChange={(checked) =>
                onChange('incomplete', checked as boolean)
              }
            />
            <Label
              htmlFor="incomplete"
              className={`text-sm cursor-pointer ${
                status.incomplete
                  ? '!text-cpl-text-dark'
                  : 'font-normal !text-cpl-secondary-grey-very-dark'
              }`}
            >
              Incomplete
            </Label>
          </div>

           
          {/* Completed */}
          <div className="flex items-center space-x-2">
            <Checkbox
              id="completed"
              checked={status.completed}
              onCheckedChange={(checked) =>
                onChange('completed', checked as boolean)
              }
            />
            <Label
              htmlFor="completed"
              className={`text-sm cursor-pointer ${
                status.completed
                  ? '!text-cpl-text-dark'
                  : 'font-normal !text-cpl-secondary-grey-very-dark'
              }`}
            >
              Completed
            </Label>
          </div>

          {/* Exclude Cancelled */}
          <div className="flex items-center space-x-2">
            <Checkbox
              id="excludeCancelled"
              checked={status.excludeCancelled}
              onCheckedChange={(checked) =>
                onChange('excludeCancelled', checked as boolean)
              }
            />
            <Label
              htmlFor="excludeCancelled"
              className={`text-sm cursor-pointer ${
                status.excludeCancelled
                  ? '!text-cpl-text-dark'
                  : 'font-normal !text-cpl-secondary-grey-very-dark'
              }`}
            >
              Exclude Cancelled appt.
            </Label>
          </div>
        </div>
      )}
    </div>
  );
};
