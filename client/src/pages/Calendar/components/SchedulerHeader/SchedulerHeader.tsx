import type { FC } from 'react';
import { Button } from '@/components/ui/button';
import FullCalendar from '@fullcalendar/react';
import {
  FilterIcon,
  AddIcon,
  BackIcon,
  ForwardIcon,
  DownIcon,
} from '@nds/icon-library';
import { useContext, useState } from 'react';
import { CalendarView, MainCalendarView } from '../Scheduler/types';
import {
  formatDateRange,
  getMonthYearString,
} from '../../utils/calendar.utils';
import { AppointmentsContext } from '../../contextProvider/AppointmentContextProvider';
import { getAvailableMainViews } from './utils';
import { PreferencesDrawer } from '../PreferencesDrawer/PreferencesDrawer';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { LayoutContext } from '../../contextProvider/LayoutProvider';
import { CheckIcon } from 'lucide-react';
import CalendarLeftIcon from '@/icons/CalendarLeftIcon';
import CalendarRightIcon from '@/icons/CalendarRightIcon';
import { CalendarViewType } from '@/pages/ResourceTimeline/FullCalendarResourceTimelineSimple';
import { useLocation } from 'react-router-dom';
import { usePermissions } from '@/pages/Calendar/contextProvider/PermissionProvider';
import { Permissions } from '@/lib/permissions';
import { AppointmentLegendPopover } from '@/components/common/AppointmentLegendPopover';

interface SchedulerHeaderProps {
  calendarRef: React.RefObject<FullCalendar>;
  currentView: CalendarView | CalendarViewType;
  setCreateAppointmentDialogOpen?: (isOpen: boolean) => void;
  mainCalendarView?: MainCalendarView;
  setMainCalendarView?: (view?: MainCalendarView) => void;
  setSelectedMonth?: (month: string) => void;
}

export const SchedulerHeader: FC<SchedulerHeaderProps> = ({
  calendarRef,
  currentView,
  setCreateAppointmentDialogOpen,
  mainCalendarView,
  setMainCalendarView,
  setSelectedMonth,
}) => {
  const { dateRange } = useContext(AppointmentsContext);
  const { isScreenView, isSideCalendarOpen, toggleSidePanel } =
    useContext(LayoutContext);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const location = useLocation();
  const isTimelinePath = location.pathname.startsWith('/timeline');
  const { isFullAccess } = usePermissions();
  const canCreateAppointment = isFullAccess(Permissions.CREATE_APPOINTMENT);

  const handlePrev = (): void => {
    if (calendarRef.current) {
      const updatedDateAPI = calendarRef.current.getApi();
      const prevMonth = updatedDateAPI.getDate().getMonth();
      updatedDateAPI.prev();
      // After navigation, check if month changed
      setTimeout(() => {
        const newDate = updatedDateAPI.getDate();
        const newMonth = newDate.getMonth();
        if (prevMonth !== newMonth && typeof setSelectedMonth === 'function') {
          setSelectedMonth(getMonthYearString(newDate));
        }
      }, 0);
    }
  };

  const handleNext = (): void => {
    if (calendarRef.current) {
      const updatedDateAPI = calendarRef.current.getApi();
      const prevMonth = updatedDateAPI.getDate().getMonth();
      updatedDateAPI.next();
      setTimeout(() => {
        const newDate = updatedDateAPI.getDate();
        const newMonth = newDate.getMonth();
        if (prevMonth !== newMonth && typeof setSelectedMonth === 'function') {
          setSelectedMonth(getMonthYearString(newDate));
        }
      }, 0);
    }
  };

  const handleToday = (): void => {
    if (calendarRef.current) {
      calendarRef.current.getApi().today();
      if (setSelectedMonth) {
        setSelectedMonth(getMonthYearString(new Date()));
      }
    }
  };
  const handleViewChange = (view: string): void => {
    if (view === 'timeGridDay' && calendarRef.current) {
      calendarRef.current.getApi().gotoDate(new Date());
    }
    if (setMainCalendarView) {
      setMainCalendarView(view as MainCalendarView);
      setSelectedMonth(getMonthYearString(new Date()));
    }
  };

  return (
    <div className="top-0 bg-cpl-secondary-blue-light z-50 w-full flex items-center border-b border-cpl-secondary-grey-mediem h-[48px]">
      {!isTimelinePath && (
        <button
          className={`border-r border-cpl-secondary-grey-mediem z-50 drop-shadow p-2 h-full cursor-pointer px-4 ${!isScreenView && isSideCalendarOpen ? 'bg-cpl-side-panel-open-bg' : ''}`}
          onClick={toggleSidePanel}
        >
          {!isScreenView && isSideCalendarOpen ? (
            <CalendarLeftIcon
              width={24}
              height={24}
              color="var(--color-cpl-primary-dark-greyish-blue)"
            />
          ) : (
            <CalendarRightIcon
              width={24}
              height={24}
              color="var(--color-cpl-primary-dark-greyish-blue)"
            />
          )}
        </button>
      )}
      {/* Left Section: Navigation */}
      <div className="flex items-center gap-3 border-r border-cpl-secondary-grey-mediem p-2 px-4">
        <div className="flex items-center gap-2">
          <button onClick={handlePrev} className="cursor-pointer">
            <BackIcon
              width={16}
              height={16}
              color="var(--color-cpl-primary-dark-greyish-blue)"
            />
          </button>
          <div className="h-[20px] w-[1px] bg-cpl-secondary-grey-mediem" />
          <button onClick={handleNext} className="cursor-pointer">
            <ForwardIcon
              width={16}
              height={16}
              color="var(--color-cpl-primary-dark-greyish-blue)"
            />
          </button>
        </div>
        <Button
          onClick={handleToday}
          type="button"
          className="h-[28px] cursor-pointer text-xs text-cpl-Secondary-grey-dark hover:text-white text-center rounded-[4px] border border-cpl-secondary-grey-mediem bg-white hover:bg-cpl-primary-dark-greyish-blue"
        >
          Today
        </Button>
      </div>
      <div className="w-full flex items-center justify-between p-2 px-5">
        <div className="">
          <div className="flex items-center gap-4">
            <div className="font-medium text-cpl-text-dark text-nowrap">
              {formatDateRange(dateRange.start, dateRange.end, {
                view:
                  mainCalendarView === 'customDates'
                    ? currentView
                    : mainCalendarView,
                viewTitle: calendarRef.current?.getApi()?.view?.title,
              })}
            </div>
            {/* Only show dropdown if not on timeline path */}
            {!isTimelinePath && (
              <Select
                onValueChange={handleViewChange}
                value={mainCalendarView || ''}
              >
                <SelectTrigger className="bg-white text-cpl-text-dark font-semibold text-xs rounded-[4px] h-[28px] border-cpl-primary-greyish-blue">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  {getAvailableMainViews().map((option) => (
                    <SelectItem
                      key={option.value}
                      value={option.value}
                      className="data-[state=checked]:bg-[#43495E] data-[state=checked]:text-white"
                      selectIndicator={
                        <div className="w-4 h-4 rounded-[4px] bg-white flex justify-center items-center">
                          <CheckIcon className="size-4 text-[#43495E]" />
                        </div>
                      }
                    >
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <AppointmentLegendPopover />
          {canCreateAppointment && (
            <Button
              onClick={() => setCreateAppointmentDialogOpen(true)}
              className="h-[28px] rounded-[4px] font-semibold text-xs text-cpl-secondary-grey-light"
            >
              <AddIcon
                width={16}
                height={16}
                color="var(--color-cpl-secondary-grey-light)"
              />
              Appointment
            </Button>
          )}
          <button
            className="p-1 h-[28px] rounded-[4px] border border-cpl-primary-greyish-blue cursor-pointer hover:shadow-xl flex items-center gap-2"
            onClick={() => setPreferencesOpen(true)}
          >
            <FilterIcon
              width={16}
              height={16}
              color="var(--color-cpl-primary-dark-greyish-blue)"
            />
            <DownIcon
              width={16}
              height={16}
              color="var(--color-cpl-primary-dark-greyish-blue)"
            />
          </button>
        </div>
      </div>

      <PreferencesDrawer
        open={preferencesOpen}
        onOpenChange={setPreferencesOpen}
      />
    </div>
  );
};
