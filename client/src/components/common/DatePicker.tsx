import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { CalendarBlankIcon } from '@nds/icon-library';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { PopoverPortal } from '@radix-ui/react-popover';
import { useState } from 'react';
import { FieldError } from '@/pages/Calendar/components/AppointmentDialog/Error/types/errors';
import { getBorderClassForError } from '@/pages/Calendar/components/AppointmentDialog/Error/utils/ErrorMapper';

interface DatePickerProps {
  date: Date | undefined;
  setDate: (date: Date | undefined) => void;
  label?: string;
  required?: boolean;
  disabled?: boolean;
  minDate?: Date;
  maxDate?: Date;
  placeholder?: string;
  customClassNames?: string;
  error?: FieldError;
  showError?: boolean;
}

function DatePicker({
  date,
  setDate,
  label,
  required,
  disabled = false,
  minDate,
  maxDate,
  placeholder = '',
  customClassNames,
  error,
  showError = false,
}: DatePickerProps): JSX.Element {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);

  return (
    <>
      <Popover>
        <PopoverTrigger asChild>
          <div className="text-left">
            {label && (
              <label
                htmlFor={label}
                className={cn(
                  'text-xs leading-none font-medium select-none mb-2 block !text-cpl-text-medium-dark',
                  disabled && 'pointer-events-none opacity-50',
                )}
              >
                {label}
                {required && (
                  <span className="text-cpl-error-secondary">*</span>
                )}
              </label>
            )}
            <Button
              variant={'outline'}
              type="button"
              disabled={disabled}
              className={cn(
                'w-max-[280px] justify-between text-left font-normal w-full hover:bg-white hover:text-cpl-text-medium-dark rounded-[4px]',
                !date && 'text-muted-foreground',
                disabled && 'opacity-50 cursor-not-allowed',
                getBorderClassForError(error),
                customClassNames,
              )}
            >
              {date ? (
                format(date, 'EEE, MM/dd/yyyy')
              ) : (
                <span>{placeholder}</span>
              )}
              <CalendarBlankIcon
                width="12px"
                height="12px"
                color="var(--color-cpl-text-dark)"
              />
            </Button>
            {error?.message && showError && (
              <p className="text-cpl-error-secondary text-xs mt-1">{error?.message}</p>
            )}
          </div>
        </PopoverTrigger>

        {!disabled && (
          <PopoverPortal container={container}>
            <PopoverContent className="w-auto p-0 bg-white">
              <Calendar
                selectedRange={{ from: date, to: date }}
                handleSelect={(date) => setDate(date)}
                initialFocus
                disabled={disabled}
                fromDate={minDate}
                toDate={maxDate}
              />
            </PopoverContent>
          </PopoverPortal>
        )}
      </Popover>
      <div ref={setContainer} />
    </>
  );
}

export default DatePicker;
