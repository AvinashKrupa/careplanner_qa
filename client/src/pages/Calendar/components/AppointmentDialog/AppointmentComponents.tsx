import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { ClearIcon } from '@nds/icon-library';
import { memo } from 'react';
import { FieldError } from './Error/types/errors';
import { getBorderClassForError } from './Error/utils/ErrorMapper';

// Optimized input component
export const OptimizedInput = memo(
  ({
    label,
    id,
    error,
    required,
    type = 'text',
    showError = false,
    ...props
  }: {
    label: string;
    id: string;
    error?: FieldError;
    required?: boolean;
    type?: string;
    showError?: boolean;
  } & (
    | React.InputHTMLAttributes<HTMLInputElement>
    | React.TextareaHTMLAttributes<HTMLTextAreaElement>
  )) => (
    <div>
      <Label
        htmlFor={id}
        className="!font-medium text-xs !text-cpl-text-medium-dark"
      >
        {label}
        {required && <span className="text-red-500">*</span>}
      </Label>
      <div className="relative">
        {type === 'textarea' ? (
          <Textarea
            id={id}
            className={cn(props.className, getBorderClassForError(error))}
            {...(props as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
          />
        ) : (
          <Input
            id={id}
            type={type}
            className={cn(
              type === 'number' ? 'appearance-none' : '',
              props.className,
              getBorderClassForError(error),
            )}
            style={{
              appearance: 'none',
            }}
            {...(props as React.InputHTMLAttributes<HTMLInputElement>)}
          />
        )}
      </div>
      {error?.message && showError && (
        <div className="text-red-500 text-sm mt-1 text-nowrap">
          {error?.message}
        </div>
      )}
    </div>
  ),
);
OptimizedInput.displayName = 'OptimizedInput';

// Optimized select component
export const OptimizedSelect = memo(
  ({
    label,
    options,
    value,
    onChange,
    onClear, // ✅ new: clear handler from parent
    error,
    required,
    disabled = false,
    classNames,
    labelClassName,
    showClear = false, // ✅ new: flag to show/hide clear button
    showError = false,
    placeholder,
  }: {
    label: string;
    options: { value: string; label: string }[];
    value: string;
    onChange: (value: string) => void;
    onClear?: () => void;
    error?: FieldError;
    required?: boolean;
    disabled?: boolean;
    classNames?: string;
    labelClassName?: string;
    showClear?: boolean;
    showError?: boolean;
    placeholder?: string;
  }) => {
    const handleClearClick = (e: React.MouseEvent): void => {
      e.stopPropagation();
      onClear?.(); // call parent's clear logic if provided
    };

    return (
      <div
        className={`${disabled ? 'opacity-60 pointer-events-none' : ''} w-full`}
      >
        <Label
          className={cn(
            'font-medium text-xs !text-cpl-text-medium-dark mb-1 block leading-none',
            labelClassName,
          )}
        >
          {label}
          {required && <span className="text-red-500">*</span>}
        </Label>
        <div className="relative">
          <Select
            onValueChange={onChange}
            value={value || ''}
            disabled={disabled}
          >
            <SelectTrigger
              className={cn(
                'bg-white text-sm placeholder:text-sm rounded-[4px] border text-left h-auto pr-8 truncate', // extra right padding for clear btn
                showClear && value ? 'pr-10' : 'pr-4',
                classNames,
                getBorderClassForError(error),
              )}
              disabled={disabled}
            >
              <SelectValue
                placeholder={
                  placeholder?.length
                    ? placeholder
                    : label?.length
                      ? `Select ${label}`
                      : ''
                }
                className="font-bold text-left h-auto"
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
        {error?.message && showError && (
          <div className="text-red-500 text-sm mt-1">{error?.message}</div>
        )}
      </div>
    );
  },
);

OptimizedSelect.displayName = 'OptimizedSelect';
