import * as React from 'react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { ClockIcon } from '@nds/icon-library';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { PopoverPortal } from '@radix-ui/react-popover';
import { cn } from '@/lib/utils';
import { FieldError } from '@/pages/Calendar/components/AppointmentDialog/Error/types/errors';
import { getBaseDate } from '@/pages/Calendar/components/AppointmentDialog/utils';

interface TimePickerProps {
  time: Date;
  setTime: (time: Date) => void;
  label?: string;
  required?: boolean;
  error?: FieldError;
  customClassNames?: string;
  isDisabled?: boolean;
  showError?: boolean;
  disableManualInput?: boolean;
}

export function TimePicker({
  time,
  setTime,
  label,
  required,
  error,
  customClassNames,
  isDisabled = false,
  showError = false,
  disableManualInput = false,
}: TimePickerProps): React.ReactElement {
  const [container, setContainer] = React.useState<HTMLElement | null>(null);

  // Text shown / edited in the field
  const [inputVal, setInputVal] = React.useState<string>(
    time ? format(time, 'hh:mm aa') : '',
  );

  // Keep text in sync if parent time changes (e.g. from popover)
  React.useEffect(() => {
    if (time instanceof Date && !Number.isNaN(time.getTime())) {
      setInputVal(format(time, 'hh:mm aa'));
    }
  }, [time]);

  const hours = Array.from({ length: 12 }, (_, i) => i + 1);
  const minutes = Array.from({ length: 12 }, (_, i) => i * 5);

  /* ------------ PARSE USER INPUT INTO DATE ON BLUR ---------------- */

  const parseTypedTime = (v: string): Date | null => {
    const trimmed = v.trim();
    if (!trimmed) return null;

    // Accept:
    // "1:10p", "01:10 PM", "10:05am", etc.
    //  -> leading zero is allowed now (0?[1-9])
    const regex = /^(0?[1-9]|1[0-2]):([0-5][0-9])\s*([AaPp])(?:[Mm])?$/;

    const match = trimmed.match(regex);
    if (!match) return null;

    const hour12 = Number(match[1]); // "01" -> 1, "9" -> 9
    const minute = Number(match[2]);
    const amLetter = match[3].toUpperCase(); // 'A' or 'P'

    let hour24 = hour12 % 12;
    if (amLetter === 'P') hour24 += 12;

    const d = getBaseDate(time);
    d.setHours(hour24, minute, 0, 0);
    return d;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    // Let user type freely; do NOT try to be smart here
    setInputVal(e.target.value);
  };

  const handleInputBlur = (): void => {
    const parsed = parseTypedTime(inputVal);

    if (!parsed) {
      setTime(null);
      // invalid → revert text only, don't change RHF value
      // setInputVal(format(time, 'hh:mm aa'));
      return;
    }

    // valid → update RHF + normalize display
    setTime(parsed);
    setInputVal(format(parsed, 'hh:mm aa'));
  };

  /* ---------------- DROPDOWN SELECTION (unchanged) ---------------- */

  const handleTimeChange = (
    type: 'hour' | 'minute' | 'ampm',
    value: string,
  ): void => {
    const newTime = getBaseDate(time);

    if (type === 'hour') {
      const isPM = newTime.getHours() >= 12;
      const hour = Number(value) % 12;
      newTime.setHours(isPM ? hour + 12 : hour);
    } else if (type === 'minute') {
      newTime.setMinutes(Number(value));
    } else if (type === 'ampm') {
      const hour = newTime.getHours();
      if (value === 'AM' && hour >= 12) {
        newTime.setHours(hour - 12);
      } else if (value === 'PM' && hour < 12) {
        newTime.setHours(hour + 12);
      }
    }

    setTime(newTime);
    setInputVal(format(newTime, 'hh:mm aa'));
  };

  return (
    <>
      <Popover>
        <div className="text-left ">
          <label
            htmlFor={label}
            className="!text-cpl-text-medium-dark text-xs leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50 mb-2 block"
          >
            {label}
            {required && <span className="text-red-500">*</span>}
          </label>

          {/* Button UI kept exactly the same */}
          <Button
            type="button"
            variant="outline"
            className={cn(
              `w-full flex-nowrap justify-between items-center hover:bg-white text-cpl-text-dark hover:text-cpl-text-dark`,
              customClassNames,
            )}
            disabled={isDisabled}
          >
            <input
              value={inputVal}
              onChange={handleInputChange}
              onBlur={handleInputBlur}
              disabled={disableManualInput}
              className={cn(
                'bg-transparent border-none outline-none text-left text-sm flex-1 min-w-0',
                disableManualInput &&
                  'cursor-not-allowed text-cpl-text-medium-dark',
              )}
            />

            <PopoverTrigger asChild>
              <span
                role="button"
                tabIndex={0}
                aria-label="Open time picker"
                className="
      inline-flex items-center justify-center
      h-4 w-4
      rounded
      cursor-pointer
      text-cpl-text-medium-dark
      hover:bg-cpl-secondary-light-grey
      hover:text-cpl-primary-dark-greyish-blue
      focus:outline-none
      focus:ring-2
      focus:ring-cpl-primary-blue
      focus:ring-offset-2
      active:scale-95
      transition
    "
              >
                <ClockIcon width="12px" height="12px" />
              </span>
            </PopoverTrigger>
          </Button>

          {error?.message && showError && (
            <p className="text-red-500 text-sm mt-1 absolute ">
              {error?.message}
            </p>
          )}
        </div>

        <PopoverPortal container={container ?? undefined}>
          <PopoverContent className="w-auto p-2 bg-white h-72 overflow-auto">
            <div className="flex divide-x">
              {/* Hours */}
              <ScrollArea className="w-24">
                <div className="flex flex-col gap-1 p-1">
                  {hours.map((hour) => (
                    <Button
                      key={hour}
                      size="sm"
                      variant={
                        time?.getHours() % 12 === hour % 12
                          ? 'default'
                          : 'ghost'
                      }
                      onClick={() => handleTimeChange('hour', hour.toString())}
                    >
                      {hour}
                    </Button>
                  ))}
                </div>
                <ScrollBar orientation="vertical" />
              </ScrollArea>

              {/* Minutes */}
              <ScrollArea className="w-24">
                <div className="flex flex-col gap-1 p-1">
                  {minutes.map((minute) => (
                    <Button
                      key={minute}
                      size="sm"
                      variant={
                        Math.floor(time?.getMinutes() / 5) * 5 === minute
                          ? 'default'
                          : 'ghost'
                      }
                      onClick={() =>
                        handleTimeChange('minute', minute.toString())
                      }
                    >
                      {minute.toString().padStart(2, '0')}
                    </Button>
                  ))}
                </div>
                <ScrollBar orientation="vertical" />
              </ScrollArea>

              {/* AM/PM */}
              <div className="flex flex-col gap-1 p-1">
                {['AM', 'PM'].map((ampm) => (
                  <Button
                    key={ampm}
                    size="sm"
                    variant={
                      (ampm === 'AM' && time?.getHours() < 12) ||
                      (ampm === 'PM' && time?.getHours() >= 12)
                        ? 'default'
                        : 'ghost'
                    }
                    onClick={() => handleTimeChange('ampm', ampm)}
                  >
                    {ampm}
                  </Button>
                ))}
              </div>
            </div>
          </PopoverContent>
        </PopoverPortal>
      </Popover>

      {/* Portal container anchor */}
      <div ref={setContainer} />
    </>
  );
}
