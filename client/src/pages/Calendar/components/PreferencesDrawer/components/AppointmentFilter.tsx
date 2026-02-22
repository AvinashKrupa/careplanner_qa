import { FC } from 'react';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface AppointmentFilterProps {
  appointmentTypes: {
    service: boolean;
    nonService: boolean;
    breakTime: boolean;
    driveTime: boolean;
    unavailable: boolean;
  };
  onChange: (
    field: keyof AppointmentFilterProps['appointmentTypes'],
    value: boolean,
  ) => void;
  isExpanded: boolean;
  onToggle: () => void;
}

export const AppointmentFilter: FC<AppointmentFilterProps> = ({
  appointmentTypes,
  onChange,
  isExpanded,
  onToggle,
}) => {
  const appointmentOptions = [
    { key: 'service' as const, label: 'Service' },
    { key: 'nonService' as const, label: 'Non-service' },
    { key: 'breakTime' as const, label: 'Break Time' },
    { key: 'driveTime' as const, label: 'Drive Time' },
    { key: 'unavailable' as const, label: 'Unavailable' },
  ];

  return (
    <div className="mb-6 border-b border-gray-200 border-dotted pb-6">
      <button
        onClick={onToggle}
        className="flex items-center gap-2 text-sm font-semibold text-cpl-text-dark hover:text-gray-700 mb-3 justify-between w-full"
      >
        <div>Appointments</div>
        {isExpanded ? (
          <ChevronUp className="w-4 h-4" />
        ) : (
          <ChevronDown className="w-4 h-4" />
        )}
      </button>
      {isExpanded && (
        <div className="space-y-3">
          {appointmentOptions.map((option) => (
            <div key={option.key} className="flex items-center space-x-2">
              <Checkbox
                id={option.key}
                checked={appointmentTypes[option.key]}
                onCheckedChange={(checked) =>
                  onChange(option.key, checked as boolean)
                }
              />
              <Label
                htmlFor={option.key}
                className={`text-sm cursor-pointer ${
                  appointmentTypes[option.key]
                    ? '!text-cpl-text-dark'
                    : 'font-normal !text-cpl-secondary-grey-very-dark'
                }`}
              >
                {option.label}
              </Label>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
