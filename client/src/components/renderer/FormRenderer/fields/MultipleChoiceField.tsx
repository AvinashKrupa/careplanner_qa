import * as React from 'react';
import { MultipleChoiceFieldProps } from '@/pages/Calendar/components/AppointmentDialog/TabComponents/documents/documentForms/types';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

const MultipleChoiceField: React.FC<MultipleChoiceFieldProps> = ({
  field,
  value = '',
  onChange,
  label,
  required = false,
  error,
  disabled = false,
  showError = false,
}) => {
  const options = field?.values || [];

  const handleRadioChange = (selectedValue: string): void => {
    if (disabled) return; // 🛑 Ignore changes when disabled
    onChange?.(selectedValue);
  };

  return (
    <div
      className={`flex flex-col gap-2 w-full ${
        disabled ? 'opacity-50 pointer-events-none' : ''
      }`}
    >
      {/* Label */}
      {label && (
        <label className="text-xs font-medium !text-cpl-text-medium-dark">
          {label}
          {required && <span className="text-cpl-error-secondary">*</span>}
        </label>
      )}

      {/* Radio Options */}
      <RadioGroup value={value} onValueChange={handleRadioChange}>
        <div className="flex flex-wrap gap-4">
          {options.map((option) => {
            const optionValue = option?.value || option?.label || '';
            const optionLabel = option?.label || option?.value || '';

            return (
              <div key={optionValue} className="flex items-center gap-2">
                <RadioGroupItem
                  value={optionValue}
                  disabled={disabled} // ⬅️ disable radio input
                  className="cursor-pointer"
                />
                <span className="text-xs font-medium !text-cpl-text-dark">
                  {optionLabel}
                </span>
              </div>
            );
          })}
        </div>
      </RadioGroup>

      {/* Error Message */}
      {error && showError && (
        <span className="text-xs text-cpl-error-secondary mt-1">{error}</span>
      )}
    </div>
  );
};

export default MultipleChoiceField;
