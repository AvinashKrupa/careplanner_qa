import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { SingleSelectDropdownFieldProps } from '@/pages/Calendar/components/AppointmentDialog/TabComponents/documents/documentForms/types';
import { ClearIcon } from '@nds/icon-library';
import { ReactElement } from 'react';

const SingleSelectDropdownField = ({
  label,
  options = [],
  value,
  onChange,
  onClear, // ✅ new: clear handler from parent
  error,
  required,
  disabled = false,
  classNames,
  showClear = false, // ✅ new: flag to show/hide clear button
  showError = false,
  placeholder,
}: SingleSelectDropdownFieldProps): ReactElement => {
  const handleClearClick = (e: React.MouseEvent): void => {
    e.stopPropagation();
    onClear?.(); // call parent's clear logic if provided
  };

  return (
    <div className={disabled ? 'opacity-60 pointer-events-none' : ''}>
      <Label className="font-medium text-xs !text-cpl-text-medium-dark">
        {label}
        {required && <span className="text-cpl-error-secondary">*</span>}
      </Label>
      <div className="relative">
        <Select
          onValueChange={onChange}
          value={value || ''}
          disabled={disabled}
        >
          <SelectTrigger
            className={cn(
              'bg-cpl-input-bg text-cpl-text-dark rounded-[4px] border text-left h-auto pr-8', // extra right padding for clear btn
              error
                ? 'border-cpl-error-secondary focus:ring-cpl-error-secondary'
                : 'border-cpl-input-bg',
              showClear && value ? 'pr-10' : 'pr-4',
              classNames,
            )}
            disabled={disabled}
          >
            <SelectValue
              placeholder={placeholder?.length ? placeholder : ''}
              className="font-bold text-left"
            />
          </SelectTrigger>
          <SelectContent className="bg-white rounded-[4px]">
            {options.map((option, ind) => (
              <SelectItem key={option.value + ind} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* ✅ Clear button (only shows when flag=true and value selected) */}
        {showClear && value && (
          <button
            type="button"
            onClick={handleClearClick}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 transition"
          >
            <ClearIcon
              width={16}
              height={16}
              color="var(--color-cpl-primary-greyish-blue)"
            />
          </button>
        )}
      </div>
      {error && showError && (
        <div className="text-cpl-error-secondary text-xs mt-1">{error}</div>
      )}
    </div>
  );
};

export default SingleSelectDropdownField;
