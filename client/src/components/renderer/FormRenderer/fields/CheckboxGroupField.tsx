import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { CheckboxGroupFieldProps } from '@/pages/Calendar/components/AppointmentDialog/TabComponents/documents/documentForms/types';
import { ReactElement } from 'react';

const CheckboxGroupField = ({
  id,
  label,
  value = [],
  onChange,
  required,
  error,
  field,
  labelClassName,
  disabled,
  showError = false,
}: CheckboxGroupFieldProps): ReactElement => {
  const handleOptionChange = (optionValue: string, checked: boolean): void => {
    if (disabled) return; // 🛑 ignore changes when disabled

    const currentValues = Array.isArray(value) ? [...value] : [];
    const updatedValues = checked
      ? [...currentValues, optionValue]
      : currentValues.filter((v) => v !== optionValue);

    onChange?.(updatedValues);
  };

  return (
    <div
      className={cn(
        'flex flex-col gap-1',
        disabled && 'opacity-50 pointer-events-none', // 🟡 disable entire component
      )}
    >
      <Label
        className={cn(
          '!font-medium text-xs !text-cpl-text-medium-dark',
          labelClassName,
        )}
      >
        {label}
        {required && <span className="text-cpl-error-secondary">*</span>}
      </Label>

      <div className="flex flex-col gap-2">
        {field?.values?.map((opt) => (
          <Label
            key={opt.value}
            htmlFor={`${id}_${opt.value}`}
            className="flex items-center gap-2 w-fit text-xs !text-cpl-text-dark"
          >
            <Checkbox
              id={`${id}_${opt.value}`}
              checked={Array.isArray(value) && value.includes(opt.value)}
              onCheckedChange={(checked: boolean) =>
                handleOptionChange(opt.value, checked)
              }
              disabled={disabled} // ⬅️ disable checkbox
            />
            {opt.label}
          </Label>
        ))}
      </div>

      {error && showError && (
        <p className="text-xs text-cpl-error-secondary mt-1">{error}</p>
      )}
    </div>
  );
};

export default CheckboxGroupField;
