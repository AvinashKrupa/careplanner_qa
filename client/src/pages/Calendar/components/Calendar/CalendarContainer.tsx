import { Calendar } from '@/components/ui/calendar';
import { useContext, useState } from 'react';
import { AppointmentsContext } from '../../contextProvider/AppointmentContextProvider';
import { PushPinIcon, PushPinSlashIcon } from '@nds/icon-library';
import UserContainer from '../User/UserContainer';
import { getCalendarViewForRange } from './calendar.utils';
import { LayoutContext } from '../../contextProvider/LayoutProvider';
import {
  addDays,
  differenceInCalendarDays,
  eachDayOfInterval,
  endOfDay,
  endOfMonth,
  endOfWeek,
  isAfter,
  isBefore,
  isSameDay,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import { getMonthYearString } from '../../utils/calendar.utils';

const MaxDayViewSelection = 7;
const MaxSelection = 28;

function CalendarContainer({
  calendarRef,
  selectedMonth,
  setSelectedMonth,
}): JSX.Element {
  const context = useContext(AppointmentsContext);
  const { setDateRange, dateRange, setCurrentView, mainCalendarView } = context;

  const { isCalendarPinned, toggleIsCalendarPinned } =
    useContext(LayoutContext);

  const handleSelect = (date: Date) => {
    let evaluatedDateRange = {
      start: dateRange.start,
      end: dateRange.end,
    };
    switch (mainCalendarView) {
      case 'dayGridMonth':
        {
          const updatedDateRange = {
            start: startOfMonth(date),
            end: endOfMonth(date),
          };

          evaluatedDateRange = updatedDateRange;
        }

        break;

      case 'timeGridWeek': {
        const updatedDateRange = {
          start: startOfWeek(date),
          end: endOfWeek(date),
        };

        evaluatedDateRange = updatedDateRange;
        break;
      }

      case 'timeGridDay': {
        const updatedDateRange = {
          start: startOfDay(date),
          end: endOfDay(date),
        };

        evaluatedDateRange = updatedDateRange;
        break;
      }

      case 'customDates':
      default: {
        evaluatedDateRange = handleCustomDateSelection(date);
      }
    }
    if (evaluatedDateRange) {
      setDateRange(evaluatedDateRange);

      setTimeout(() => {
        const calendarApi = calendarRef.current?.getApi();
        const view =
          mainCalendarView === 'customDates'
            ? getCalendarViewForRange(
                evaluatedDateRange.start,
                evaluatedDateRange.end,
              )
            : mainCalendarView;
        const prevMonth = calendarApi.getDate().getMonth();
        if (view) {
          // Change view if needed
          if (calendarApi?.view.type !== view) {
            calendarApi?.changeView(view, evaluatedDateRange.start);
          }
          // Move to the selected date
          calendarApi?.gotoDate(evaluatedDateRange.start);
          // Update selection
          calendarApi?.select(evaluatedDateRange.start, evaluatedDateRange.end);
        }
        // Only update currentView for customDates
        if (mainCalendarView === 'customDates') {
          setCurrentView(view);
        }
        setTimeout(() => {
          const newDate = calendarApi.getDate();
          const newMonth = newDate.getMonth();
          if (
            prevMonth !== newMonth &&
            typeof setSelectedMonth === 'function'
          ) {
            setSelectedMonth(getMonthYearString(newDate));
          }
        }, 0);
      }, 0);
    }
  };

  const handleCustomDateSelection = (date: Date) => {
    const currentFrom = dateRange.start;
    const currentTo = dateRange.end;

    let evaluatedDateRange = {
      start: currentFrom,
      end: currentTo,
    };

    // Support single day selection in calendar

    // If a range is selected and it's more than 1 day, clear and select only the clicked day
    if (currentFrom && currentTo && !isSameDay(currentFrom, currentTo)) {
      evaluatedDateRange = {
        start: date,
        end: date,
      };

      return evaluatedDateRange;
    }

    const isSameAsCurrent =
      currentFrom &&
      currentTo &&
      isSameDay(currentFrom, date) &&
      isSameDay(currentTo, date);

    if (isSameAsCurrent) {
      return;
    }

    // const start = base < date ? base : date;
    // const end = base > date ? base : date;
    const start = currentFrom < date ? currentFrom : date;
    const end = currentFrom > date ? currentFrom : date;

    const selectedDays =
      dateRange.start && dateRange.end
        ? eachDayOfInterval({ start: dateRange.start, end: dateRange.end })
        : [];
    const selectedDaysCount = selectedDays.length;
    const dayCount = differenceInCalendarDays(end, start) + 1;

    if (
      selectedDaysCount === MaxSelection &&
      !(isAfter(date, dateRange.start!) && isBefore(date, dateRange.end!))
    ) {
      const fullStart = startOfWeek(date);
      const fullEnd = addDays(fullStart, selectedDaysCount - 1);

      evaluatedDateRange = {
        start: fullStart,
        end: fullEnd,
      };
    }
    if (dayCount <= MaxDayViewSelection) {
      evaluatedDateRange = {
        start,
        end,
      };
    } else {
      if (dayCount <= MaxSelection) {
        let weekCount = 2;
        if (dayCount >= 15 && dayCount <= 21) weekCount = 3;
        else if (dayCount >= 22 && dayCount <= 28) weekCount = 4;
        const fullStart = startOfWeek(start);
        const fullEnd = addDays(fullStart, MaxDayViewSelection * weekCount - 1);
        evaluatedDateRange = {
          start: fullStart,
          end: fullEnd,
        };
      } else {
        evaluatedDateRange = {
          start: date,
          end: date,
        };
      }
      return evaluatedDateRange;
    }
    return evaluatedDateRange;
  };

  return (
    <>
      <div className="flex flex-col items-center w-full">
        <div className="w-full flex justify-end p-3 pb-0">
          <button
            className="cursor-pointer"
            type="button"
            onClick={toggleIsCalendarPinned}
          >
            {isCalendarPinned ? (
              <PushPinSlashIcon
                width={16}
                height={16}
                color="var(--color-cpl-text-medium-dark)"
              />
            ) : (
              <PushPinIcon
                width={16}
                height={16}
                color="var(--color-cpl-text-medium-dark)"
              />
            )}
          </button>
        </div>
        <Calendar
          selectedRange={{ from: dateRange.start, to: dateRange.end }}
          handleSelect={handleSelect}
          selectedMonth={selectedMonth}
        />
        <UserContainer />
      </div>
    </>
  );
}

export default CalendarContainer;
