import * as React from 'react';
import { ToggleFieldProps } from '@/pages/Calendar/components/AppointmentDialog/TabComponents/documents/documentForms/types';

const ToggleField: React.FC<ToggleFieldProps> = ({
  field,
  value,
  onChange,
  handleOnchange,
  label,
  required = false,
  error,
  disabled = false, // ⬅️ NEW
  options,
  showError = false,
}) => {
  const handleChange = onChange || handleOnchange;

  // Support both boolean and numeric (0/1) toggle values
  const isChecked = typeof value === 'number' ? value === 1 : !!value;

  const handleToggle = React.useCallback(() => {
    if (disabled) return; // ⛔ Prevent toggle when disabled
    const newValue = !isChecked;
    handleChange?.(newValue);
  }, [isChecked, handleChange, disabled]);

  return (
    <div
      className={`flex flex-col gap-2 w-full ${disabled ? 'opacity-50 cursor-not-allowed' : ''
        }`}
    >
      {/* Toggle Container */}
      <div className="flex items-center gap-3">
        <span className="text-xs text-cpl-text-medium-dark mr-4">
          {field?.name || label}
          {required && <span className="text-cpl-error-secondary">*</span>}
        </span>

        {/* Toggle Switch */}
        <button
          type="button"
          role="switch"
          aria-checked={isChecked}
          disabled={disabled} // ⬅️ disable button behavior
          onClick={handleToggle}
          className={`
            relative inline-flex h-6 w-11 items-center rounded-full transition-colors
            focus:outline-none
            ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}
            ${isChecked ? 'bg-cpl-primary-blue' : 'bg-cpl-secondary-grey-mediem'}
          `}
        >
          <span
            className={`
              inline-block h-4 w-4 transform rounded-full bg-white transition-transform
              ${isChecked ? 'translate-x-6' : 'translate-x-1'}
            `}
          />
        </button>

        {options.length > 2 && (
          <span className="text-xs text-cpl-text-medium-dark">
            {options[0]?.label} - {options[1]?.label}
          </span>
        )}
      </div>

      {/* Error Message */}
      {error && showError && (
        <span className="text-xs text-cpl-error-secondary mt-1">{error}</span>
      )}
    </div>
  );
};

export default ToggleField;
