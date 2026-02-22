import { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { X, Check } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import InfiniteScrollList from '@nds/core-ui-components/Components/InfiniteScrollList';
import { FieldError } from '@/pages/Calendar/components/AppointmentDialog/Error/types/errors';
import { getBorderClassForError } from '@/pages/Calendar/components/AppointmentDialog/Error/utils/ErrorMapper';

interface Option {
  value: string;
  label: string;
}

interface MultiSelectDropdownProps {
  label?: string;
  placeholder?: string;
  options: Option[];
  value: string[];
  onChange: (value: string[]) => void;
  error?: FieldError;
  addButtonLabel: string;
  required?: boolean;
  hasMore?: boolean;
  onLoadMore?: () => Promise<void> | void;
  loading?: boolean;
  searchedValue?: string;
  setSearchValue?: (value: string) => void;
  showErrorMessage?: boolean;
  disabled?: boolean;
}

export function MultiSelectDropdown({
  label,
  options,
  value,
  onChange,
  error,
  placeholder = 'Select...',
  addButtonLabel,
  required = false,
  hasMore = false,
  onLoadMore,
  loading = false,
  searchedValue,
  setSearchValue,
  showErrorMessage = false,
  disabled = false, // ⬅️ ADDED
}: MultiSelectDropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLDivElement>(null);

  const handleToggleValue = (val: string) => {
    if (disabled) return; // 🛑 no changes allowed
    if (value.includes(val)) {
      onChange(value.filter((v) => v !== val));
    } else {
      onChange([...value, val]);
    }
  };

  const handleRemove = (val: string) => {
    if (disabled) return; // 🛑 block remove
    onChange(value.filter((v) => v !== val) || []);
  };

  const getLabel = (val: string) =>
    options.find((opt) => opt.value === val)?.label || val;

  // close only when enabled
  useEffect(() => {
    if (disabled) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setSearchValue?.('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [disabled]);

  return (
    <div
      ref={ref}
      className={cn(
        'relative',
        disabled && 'opacity-50 pointer-events-none', // ⬅️ DISABLE ALL INTERACTION
      )}
    >
      {label && (
        <Label className="mb-2 block text-xs !text-cpl-text-medium-dark font-medium">
          {label}
          {required && <span className="text-cpl-error-secondary">*</span>}
        </Label>
      )}

      <div
        className={cn(
          'flex items-center flex-wrap gap-2 rounded-md border p-[5px] bg-cpl-input-bg',
          getBorderClassForError(error),
        )}
        onClick={() => !disabled && setOpen((prev) => !prev)} // ⬅️ block open
      >
        {value.map((val) => (
          <div
            key={val}
            className="bg-cpl-light-blue-bg-color text-sm font-medium text-cpl-primary-greyish-blue border border-cpl-light-blue-bg-color rounded-[4px] px-2 py-1 flex items-center gap-1"
          >
            {getLabel(val)}
            <X
              className="w-3 h-3 cursor-pointer"
              onClick={() => handleRemove(val)}
            />
          </div>
        ))}

        <button
          type="button"
          disabled={disabled} // ⬅️ disable "Add" button
          className="bg-gray-100 text-sm px-2 py-0.5 rounded-[4px] border border-cpl-Secondary-grey-dark"
        >
          {addButtonLabel}
        </button>
      </div>

      {open &&
        !disabled && ( // ⬅️ don't show dropdown when disabled
          <div className="absolute z-50 w-full mt-1 bg-white border rounded-md shadow-md">
            <div className="p-2 border-b" ref={searchInputRef}>
              <Input
                placeholder="Search"
                disabled={disabled} // ⬅️ disable search input
                value={searchedValue}
                onChange={(e) => setSearchValue?.(e.target.value)}
                className="text-sm placeholder:text-sm"
              />
            </div>

            <div className="max-h-60 overflow-hidden p-1">
              {options.length === 0 && !loading && (
                <div className="text-sm text-muted-foreground px-3 py-2">
                  No options found
                </div>
              )}

              <InfiniteScrollList
                key={label}
                items={options}
                fetchMore={onLoadMore}
                hasMore={hasMore}
                isLoading={loading}
                loader={
                  <div className="text-sm text-muted-foreground px-3 py-2 text-center">
                    Loading...
                  </div>
                }
                searchTerm={searchedValue}
                renderItem={(opt) => {
                  const selected = value.includes(opt.value);

                  return (
                    <div
                      key={opt.value}
                      onClick={() => handleToggleValue(opt.value)}
                      className="flex items-center gap-2 px-3 py-1.5 hover:bg-accent cursor-pointer rounded-sm text-sm"
                    >
                      <input type="checkbox" checked={selected} readOnly />
                      <span>{opt.label}</span>
                      {selected && (
                        <Check className="ml-auto w-4 h-4 text-blue-500" />
                      )}
                    </div>
                  );
                }}
                itemHeight={30}
                maxHeight={'100%'}
              />
            </div>
          </div>
        )}

      {error?.message && showErrorMessage && (
        <p className="text-cpl-error-secondary text-xs mt-1">{error.message}</p>
      )}
    </div>
  );
}
