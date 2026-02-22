import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { Label } from '@/components/ui/label';
import { DropdownOption } from '@/pages/Calendar/services/billingService';

interface FormSelectProps {
  label: string;
  value?: string;
  onChange: (value: string) => void;
  options: DropdownOption[];
  placeholder?: string;
  disabled?: boolean;
}

export function FormSelect({
  label,
  value,
  onChange,
  options,
  placeholder = 'Select',
  disabled,
}: FormSelectProps) {
  return (
    <div className="flex flex-col gap-1">
        <Label className="!font-medium text-xs !text-cpl-text-medium-dark">
          {label}
        </Label>
        <Select
        value={value}
        onValueChange={onChange}
        disabled={disabled}
        >
        <SelectTrigger
            className="
            h-[36px]
            px-3
            rounded-[6px]      
            text-xs font-medium
            border-cpl-secondary-light-grey
            focus:ring-cpl-primary-blue
            bg-white
            flex items-center
            gap-2
            overflow-hidden

            [&>span]:overflow-hidden
            [&>span]:whitespace-nowrap
            [&>span]:text-ellipsis

            [&>span>span]:overflow-hidden
            [&>span>span]:whitespace-nowrap
            [&>span>span]:text-ellipsis
            "
        >
            <SelectValue
              placeholder={
                <span className="text-cpl-text-medium-dark/60">
                  {placeholder}
                </span>
              }
            />
        </SelectTrigger>

        <SelectContent className="max-h-[240px] overflow-y-auto">
            {options.map((opt) => (
            <SelectItem
                key={opt.ids}
                value={opt.ids}
                className="text-xs whitespace-nowrap"
            >
                {opt.name}
            </SelectItem>
            ))}
        </SelectContent>
        </Select>
    </div>
  );
}
