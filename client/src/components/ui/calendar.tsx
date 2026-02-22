import { useState, useEffect, useMemo } from 'react';
import { BackIcon, ForwardIcon } from '@nds/icon-library';
import { eachDayOfInterval, isDate, isSameDay, isSameMonth } from 'date-fns';
import { DayPicker, DayPickerProps } from 'react-day-picker';
import { cn, isNotBeforeMinDate } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button';

type CalendarViewType =
  | 'dayGridMonth'
  | 'timeGridWeek'
  | 'timeGridDay'
  | 'customDates';

type CalendarProps = {
  selectedRange?: { from: Date | undefined; to: Date | undefined };
  handleSelect?: (date: Date) => void;
  showOutsideDays?: boolean;
  className?: string;
  classNames?: Record<string, string>;
  initialFocus?: boolean;
  isDaySelection?: boolean;
  currentView?: CalendarViewType;
  selectedMonth?: string;
  fromDate?: Date;
} & Omit<DayPickerProps, 'selected' | 'onSelect' | 'mode'>;

function Calendar({
  handleSelect,
  className,
  classNames,
  selectedRange = { from: undefined, to: undefined },
  showOutsideDays = true,
  selectedMonth,
  fromDate,
  ...restProps
}: CalendarProps) {
  const [month, setMonth] = useState<Date | undefined>(new Date());

  const isFromDate = isDate(fromDate);

  const minSelectableDate = useMemo(() => {
    if (!isFromDate) {
      return;
    }
    const date = fromDate ? new Date(fromDate) : new Date();
    date.setHours(0, 0, 0, 0);
    return date;
  }, [fromDate]);

  // Parse selectedMonth (e.g., "July, 2024") and set month accordingly
  useEffect(() => {
    if (selectedMonth) {
      // Parse month string
      const parsed = Date.parse(`1 ${selectedMonth}`); // Changed to 1st of month for more reliable parsing
      if (!isNaN(parsed)) {
        setMonth(new Date(parsed));
      }
    }
  }, [selectedMonth]);

  const selectedDays =
    selectedRange.from && selectedRange.to
      ? eachDayOfInterval({ start: selectedRange.from, end: selectedRange.to })
      : [];

  const getWeeklyModifiers = () => {
    if (!selectedRange.from || !selectedRange.to)
      return { weekStartDays: [], weekEndDays: [] };

    const daysInRange = eachDayOfInterval({
      start: selectedRange.from,
      end: selectedRange.to,
    });

    const weekStartDays = daysInRange.filter((d) => d.getDay() === 0);
    const weekEndDays = daysInRange.filter((d) => d.getDay() === 6);

    return { weekStartDays, weekEndDays };
  };

  const { weekStartDays, weekEndDays } = getWeeklyModifiers();

  const handleDateSelect = (date: Date) => {
    if (handleSelect && !isFromDate) {
      handleSelect(date);
    } else if (
      isFromDate &&
      handleSelect &&
      isNotBeforeMinDate(date, minSelectableDate)
    ) {
      handleSelect(date);
    }

    // Always update the month view to show the selected date's month
    if (!isSameMonth(date, month || new Date())) {
      setMonth(new Date(date.getFullYear(), date.getMonth(), 1));
    }
  };

  return (
    <DayPicker
      selected={selectedRange}
      month={month}
      onMonthChange={setMonth}
      showOutsideDays={showOutsideDays}
      className={cn('p-3 border-b border-cpl-secondary-light-grey', className)}
      classNames={{
        months: 'flex flex-col sm:flex-row gap-2',
        month: 'flex flex-col gap-2',
        caption: 'flex justify-center relative items-center w-full',
        caption_label:
          'text-[15px] font-medium text-cpl-primary-dark-greyish-blue',
        nav: 'flex items-center gap-1',
        nav_button: cn(
          buttonVariants({ variant: 'ghost' }),
          'absolute size-7 shadow-none hover:bg-transparent p-0',
        ),
        nav_button_previous: 'left-0',
        nav_button_next: 'right-0',
        table: 'w-full border-collapse space-x-1',
        head_row: 'flex',
        head_cell: 'text-cpl-text-dark rounded-md w-6 font-normal text-[11px]',
        row: 'flex w-full mt-1',
        cell: cn(
          'relative w-6 h-6 p-0 text-center text-sm focus-within:relative focus-within:z-20 [&:has([aria-selected])]:bg-accent [&:has([aria-selected].day-range-end)]:rounded-r-md',
          '[&:has([aria-selected])]:rounded-full',
          '[&:has(.day-outside)]:bg-red-500 [&:has(.day-outside)]:hover:bg-red-500 cursor-pointer',
        ),
        day: cn(
          buttonVariants({ variant: 'ghost' }),
          'size-6 !p-1 font-normal aria-selected:opacity-100',
          'day-outside:text-gray-300 day-outside:hover:bg-transparent day-outside:cursor-default',
        ),
        day_disabled: 'text-muted-foreground opacity-50 hover:bg-transparent',
        day_hidden: 'text-muted-foreground opacity-60',
        ...classNames,
      }}
      modifiersClassNames={{
        start:
          'bg-cpl-secondary-grey-mediem text-cpl-text-dark rounded-none rounded-l-sm hover:bg-cpl-secondary-grey-mediem hover:text-cpl-text-dark',
        middle:
          'bg-cpl-secondary-grey-mediem text-cpl-text-dark hover:bg-cpl-secondary-grey-mediem hover:text-cpl-text-dark rounded-none',
        end: 'bg-cpl-secondary-grey-mediem text-cpl-text-dark rounded-none rounded-r-sm hover:bg-cpl-secondary-grey-mediem hover:text-cpl-text-dark',
        weekEndDays: '',
        outside: 'opacity-30',
        disabled: 'bg-transparent cursor-not-allowed',
      }}
      modifiers={{
        start: selectedRange.from ? [selectedRange.from] : [],
        end: selectedRange.to ? [selectedRange.to] : [],
        middle:
          selectedDays.length > 2
            ? selectedDays.filter(
                (d) =>
                  selectedRange.from &&
                  selectedRange.to &&
                  !isSameDay(d, selectedRange.from) &&
                  !isSameDay(d, selectedRange.to),
              )
            : [],
        today: [new Date()],
        weekStartDays,
        weekEndDays,
      }}
      disabled={{
        ...(isFromDate && { before: minSelectableDate }), // Disable dates before minSelectableDate
      }}
      components={{
        IconLeft: ({ className, ...rest }) => (
          <button className={cn(className, 'cursor-pointer')} {...rest}>
            <BackIcon
              width={16}
              height={16}
              color="var(--color-cpl-primary-dark-greyish-blue)"
            />
          </button>
        ),
        IconRight: ({ className, ...rest }) => (
          <button className={cn(className, 'cursor-pointer')} {...rest}>
            <ForwardIcon
              width={16}
              height={16}
              color="var(--color-cpl-primary-dark-greyish-blue)"
            />
          </button>
        ),
        DayContent: ({ date, activeModifiers }) => {
          return (
            <div
              onClick={() => handleDateSelect(date)}
              className={`flex items-center justify-center text-[11px] font-normal ${
                activeModifiers.today
                  ? 'text-xs w-5 h-full rounded-sm bg-cpl-secondary-light-blue text-white'
                  : 'px-2'
              }`}
            >
              {date.getDate()}
            </div>
          );
        },
      }}
      {...restProps}
    />
  );
}

export { Calendar, type CalendarViewType };
