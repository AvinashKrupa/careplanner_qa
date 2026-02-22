/* eslint-disable max-lines-per-function */
import { DateClickArg } from '@fullcalendar/interaction';
import { CalendarAppointment } from '../../eventTypes';
import { useFullCalendarAdapter } from '../../hooks/useFullCalendarAdapter';
import { useRef, useEffect, useState, useContext } from 'react';
import { SchedulerHeader } from '../SchedulerHeader/SchedulerHeader';
import { EventContentArg, EventDropArg } from '@fullcalendar/core';
import MonthEvent from './Events/MonthEvent';
import DayEvent from './Events/DayEvent';
import WeekEvent from './Events/WeekEvent';
import { CalendarView, SchedulerProps } from './types';
import CalendarContainer from '../Calendar/CalendarContainer';
import { fullCalendarAppointmentsMock } from '@/data/fullCalendarAppointmentsMock';
import FullCalendarWrapper from '@nds/core-ui-components/Components/FullCalendarWrapper';
import './FullCalendarWrapper/FullCalendarWrapperStyles.css';
import ShowMoreAppointmentSidePanel from '../ShowMoreAppointmentSidePanel/ShowMoreAppointmentSidePanel';
import { LayoutContext } from '../../contextProvider/LayoutProvider';
import { MinimizeIcon, MaximiseIcon } from '@nds/icon-library';

function Scheduler({
  currentView,
  appointments,
  onDateClick,
  onEventClick,
  handleDateChange,
  setCreateAppointmentDialogOpen,
  updateAppointmentTime,
  mainCalendarView,
  setMainCalendarView,
  handleEditAppointment,
}: SchedulerProps): JSX.Element {
  const { fullCalendarAppointments } = useFullCalendarAdapter(appointments);

  const {
    isScreenView,
    isSideCalendarOpen,
    toggleScreenView,
    calendarPreferences,
    isFilterActive,
  } = useContext(LayoutContext);
  const noAppointmentsFound = isFilterActive && appointments?.length < 1;

  const calendarRef = useRef(null);

  const hideWeekends = calendarPreferences?.weekType === 'workWeek';
  const [selectedMonth, setSelectedMonth] = useState<string | undefined>(
    undefined,
  );

  const updateTitleTimeOnly = (title: string, newTimeLabel: string): string => {
    if (!title) return title;

    const timeRegex = /Time\s*\([^)]+\)/;

    if (timeRegex.test(title)) {
      return title.replace(timeRegex, `Time (${newTimeLabel})`);
    }

    // fallback: append time if missing
    return `${title} Time (${newTimeLabel})`;
  };

  const handleEventDrop = (info: EventDropArg): void => {
    const { event } = info;

    const appointment = appointments?.find((a) => a.appointmentId === event.id);

    if (!appointment) return;

    const startDate = new Date(event.startStr);
    const endDate = new Date(event.endStr);

    // Format time SAME as timeLabel
    const newTimeLabel = `${startDate.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })} - ${endDate.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })}`;

    const updatedTitle = updateTitleTimeOnly(appointment.title, newTimeLabel);

    const updatedEvent = {
      ...appointment,
      appointmentId: event.id,
      startDateTime: startDate,
      endDateTime: endDate,
      title: updatedTitle,
    };

    updateAppointmentTime(updatedEvent);
    calendarRef.current?.getApi().refetchEvents();
  };

  const handleViewChange = (view: CalendarView): void => {
    setTimeout(() => {
      if (calendarRef?.current?.getApi()?.view?.type !== view) {
        calendarRef.current.getApi().changeView(view);
      }
    }, 0);
  };

  const activeView =
    mainCalendarView === 'customDates' ? currentView : mainCalendarView;

  useEffect(() => {
    handleViewChange(activeView);
  }, [activeView]);

  useEffect(() => {
    const calendarApi = calendarRef.current?.getApi?.();
    const calendarEl = calendarApi?.el;
    if (!calendarEl) return;

    const resizeObserver = new ResizeObserver(() => {
      if (calendarApi) {
        setTimeout(() => {
          calendarApi.updateSize();
          calendarApi.render(); // forces column widths recalculation
        }, 50);
      }
    });

    resizeObserver.observe(calendarEl);

    return () => resizeObserver.disconnect();
  }, [isSideCalendarOpen]);

  useEffect(() => {
    if (calendarRef.current && calendarPreferences) {
      const calendarApi = calendarRef.current.getApi();

      calendarApi.setOption(
        'weekends',
        calendarPreferences.weekType !== 'workWeek',
      );

      // Update time range for time grid views
      if (calendarPreferences.timeRange) {
        const slotMinTime = `${calendarPreferences.timeRange.from}:00`;

        const [endHour, endMinute] =
          calendarPreferences.timeRange.to.split(':');
        let maxHour = parseInt(endHour, 10) + 1;

        if (maxHour >= 24) {
          maxHour = 24;
        }

        const slotMaxTime =
          maxHour === 24
            ? '24:00:00'
            : `${maxHour.toString().padStart(2, '0')}:${endMinute}:00`;

        calendarApi.setOption('slotMinTime', slotMinTime);
        calendarApi.setOption('slotMaxTime', slotMaxTime);
      }
    }
  }, [calendarPreferences?.weekType, calendarPreferences?.timeRange]);

  function renderEventContent(eventContent: EventContentArg): JSX.Element {
    const viewType = eventContent.view.type;
    switch (viewType) {
      case 'dayGridMonth':
        return (
          <MonthEvent
            eventContent={eventContent}
            onOpenMoreEvents={handleOpenMoreEvents}
            handleEventClick={handleEventClick}
          />
        );
      case 'timeGridWeek':
        return (
          <WeekEvent
            eventContent={eventContent}
            onOpenMoreEvents={handleOpenMoreEvents}
            handleEventClick={handleEventClick}
          />
        );
      case 'timeGridDay':
        return (
          <DayEvent
            eventContent={eventContent}
            handleEventClick={handleEventClick}
          />
        );

      default:
        return (
          <DayEvent
            eventContent={eventContent}
            handleEventClick={handleEventClick}
            onOpenMoreEvents={handleOpenMoreEvents}
          />
        );
    }
  }

  const handleEventClick = (appointment: CalendarAppointment): void => {
    onEventClick(appointment.id, appointment?.extendedProps);
  };

  const handleDateClick = (arg: DateClickArg): void => {
    onDateClick(arg.date);
  };

  const showMoreAppointmentDialogOnClose = (): void => {
    setDrawerOpen(false);
    setAllAppointmentsInGroup([]);
  };

  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [allAppointmentsInGroup, setAllAppointmentsInGroup] = useState<
    CalendarAppointment[]
  >([]);

  const handleOpenMoreEvents = (appointments: CalendarAppointment[]): void => {
    setAllAppointmentsInGroup([...appointments]);
    setDrawerOpen(true);
  };

  return (
    <div className="h-full w-screen flex flex-col overflow-hidden max-w-[120%]">
      {!isScreenView ? (
        <div className="bg-white w-full max-w-full">
          <SchedulerHeader
            calendarRef={calendarRef}
            currentView={currentView}
            mainCalendarView={mainCalendarView}
            setMainCalendarView={setMainCalendarView}
            setCreateAppointmentDialogOpen={setCreateAppointmentDialogOpen}
            setSelectedMonth={setSelectedMonth}
          />
        </div>
      ) : null}

      <div
        className={`flex-1 flex ${!isScreenView && isSideCalendarOpen ? 'grid-cols-12 gap-3' : ''} w-full max-w-full h-full p-2 relative`}
      >
        <div
          className={
            'calendar-side-panel transition-all duration-500 ' +
            (!isScreenView && isSideCalendarOpen
              ? 'panel-visible flex flex-col justify-end items-center h-full w-full max-w-[206px] relative z-10'
              : 'panel-hidden h-full w-full max-w-[0px] relative z-10')
          }
        >
          <div className="w-full h-full bg-white shadow-md flex justify-center p-0">
            <CalendarContainer
              calendarRef={calendarRef}
              selectedMonth={selectedMonth}
              setSelectedMonth={setSelectedMonth}
            />
          </div>
        </div>
        <div
          className={`relative calendar-wrapper col-span-${isScreenView && !isSideCalendarOpen ? '12' : '10'}
  bg-white h-[calc(100%-10px)] w-full max-w-full ${isScreenView ? 'min-h-[90vh]' : 'min-h-[83vh]'} flex flex-col transition-all duration-500 ease-in-out
  ${noAppointmentsFound ? 'opacity-50' : ''}
`}
        >
          {noAppointmentsFound && (
            <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
              <div className="bg-white rounded-xl shadow-lg px-10 py-7 text-center max-w-sm">
                <p className="text-lg font-bold text-black-900">
                  No appointments found
                </p>
                <p className="text-sm font-medium text-black-600 mt-2">
                  Try adjusting or clearing filters
                </p>
              </div>
            </div>
          )}

          <FullCalendarWrapper
            ref={calendarRef}
            currentView={activeView}
            fullCalendarAppointments={fullCalendarAppointments}
            fullCalendarAppointmentsMock={fullCalendarAppointmentsMock}
            renderEventContent={renderEventContent}
            handleDateClick={handleDateClick}
            handleDateChange={handleDateChange}
            hideWeekends={hideWeekends}
            handleOpenMoreEvents={handleOpenMoreEvents}
            eventDrop={handleEventDrop}
            selectable={true}
            droppable={true}
            handleEventClick={() => {}}
            editable={true}
            eventDurationEditable={true}
            eventStartEditable={true}
            height="100%"
            scrollTime={'08:00:00'}
            slotMinTime={
              calendarPreferences?.timeRange.from
                ? `${calendarPreferences.timeRange.from}:00`
                : '00:00:00'
            }
            slotMaxTime={
              calendarPreferences?.timeRange.to
                ? (() => {
                    const [endHour, endMinute] =
                      calendarPreferences.timeRange.to.split(':');
                    let maxHour = parseInt(endHour, 10) + 1;

                    // Handle edge case: if adding 1 hour goes to 24 or beyond, cap at 24:00:00
                    if (maxHour >= 24) {
                      maxHour = 24;
                    }

                    return maxHour === 24
                      ? '24:00:00'
                      : `${maxHour.toString().padStart(2, '0')}:${endMinute}:00`;
                  })()
                : '24:00:00'
            }
            nowIndicatorContent={() => {
              const now = new Date();
              const timeString = now.toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              });
              return (
                <div className="w-full text-[10px] font-medium text-center text-white rounded-[9px] bg-cpl-secondary-light-blue py-[2px] px-[5.8px]">
                  {timeString}
                </div>
              );
            }}
          />

          <button
            className="absolute bg-white border border-cpl-secondary-grey-mediem rounded-sm bottom-4 right-6 z-10 cursor-pointer"
            style={{
              boxShadow: '0px 4px 16px 0px #00000029',
            }}
            onClick={() => {
              toggleScreenView();
            }}
          >
            {isScreenView ? (
              <MinimizeIcon
                width={24}
                height={24}
                color="var(--color-cpl-primary-dark-greyish-blue)"
              />
            ) : (
              <MaximiseIcon
                width={24}
                height={24}
                color="var(--color-cpl-primary-dark-greyish-blue)"
              />
            )}
          </button>
        </div>

        <ShowMoreAppointmentSidePanel
          isOpen={drawerOpen}
          appointments={allAppointmentsInGroup}
          allAppointment={fullCalendarAppointments}
          onClose={showMoreAppointmentDialogOnClose}
          onEdit={handleEditAppointment}
          currentView={activeView}
        />
      </div>
    </div>
  );
}

export default Scheduler;
