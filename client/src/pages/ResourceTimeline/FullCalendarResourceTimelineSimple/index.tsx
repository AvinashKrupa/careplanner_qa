import { useCallback } from 'react';
import FullCalendar from '@fullcalendar/react';
import resourceTimelinePlugin from '@fullcalendar/resource-timeline';
import interactionPlugin from '@fullcalendar/interaction';
import dayGridPlugin from '@fullcalendar/daygrid';
import ResourceHeaderContent from './ResourceHeaderContent';
import './slotResizing/TimelineResizer.css';
import { useCalendarState } from './hooks/useCalendarState';
import { createCalendarConfig } from './utils/calendarConfig';
import { CalendarRenderers } from './components/CalendarRenderers';
import './FullCalendarTimelineCustomStyles.css';
import { useResourceSearch } from './hooks/useResourceSearch';
import { SchedulerHeader } from '@/pages/Calendar/components/SchedulerHeader/SchedulerHeader';
import AppointmentDialogContainer from '@/pages/Calendar/components/AppointmentDialog/AppointmentDialogContainer';
import { FullCalendarTimelineAdapter } from './adapters/FullCalendarTimelineAdapter';

// Type definitions
export type CalendarViewType =
  | 'resourceTimelineDay'
  | 'resourceTimelineWeek'
  | 'resourceTimelineMonth';

interface SimpleResourceTimelineProps {
  initialView?: CalendarViewType;
}

/**
 * SimpleResourceTimeline - A calendar component for displaying resources and events
 * on a timeline with customizable views and event handling.
 *
 * This component is built on FullCalendar's resource timeline view and uses
 * custom hooks for state management, event fetching, and UI rendering.
 */
const SimpleResourceTimeline = ({
  initialView = 'resourceTimelineWeek',
}: SimpleResourceTimelineProps): JSX.Element => {
  // Use calendar state hook to manage all calendar state and events

  const {
    searchQuery,
    setSearchQuery,
    searchResults,
    selectResource,
    isLoading,
    selectedResources,
    removeResource,
  } = useResourceSearch();

  const {
    calendarRef,
    calendarEvents,
    currentView,
    eventMaxStack,
    slotMinWidth,
    handleDatesSet,
    handleEventResize,
    handleEventDrop,
    handleEventClick,
    handleViewDidMount,
    dialogState,
    openCreateAppointmentDialog,
    handleDialogClose,
    handleDateClick,
  } = useCalendarState({ initialView, selectedResources });

  // // Handle timeline resizing
  // const { handleReinitializeResizers } = useTimelineResize(
  //   calendarRef,
  //   currentView,
  //   selectedResources.length,
  //   updateSlotMinWidth,
  // );

  // Custom resource area header content with search functionality
  const resourceAreaHeaderContent = useCallback(() => {
    return (
      <ResourceHeaderContent
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        searchResults={searchResults}
        selectResource={selectResource}
        isLoading={isLoading}
      />
    );
  }, [searchQuery, searchResults, isLoading]);

  // Custom resource area header content with search functionality
  const resourceLabelContent = useCallback((info) => {
    return CalendarRenderers.resourceLabelContent(info, removeResource);
  }, []);

  // Get calendar configuration
  const calendarConfig = createCalendarConfig(initialView, slotMinWidth);

  return (
    <div className="h-[calc(100% - 48px)] flex flex-col">
      <div className="flex-1 min-h-0 grid grid-cols-12 gap-3 h-full">
        <div className="col-span-10 rounded-lg h-full">
          <div className="h-full w-screen flex flex-col overflow-hidden max-w-[120%]">
            <SchedulerHeader
              calendarRef={calendarRef}
              currentView={currentView}
              mainCalendarView={currentView}
              setCreateAppointmentDialogOpen={openCreateAppointmentDialog}
            />
            <div
              className={`relative resource-timeline-wrapper col-span-12} bg-white h-full w-full max-w-full flex flex-col transition-all duration-500 ease-in-out`}
            >
              <FullCalendar
                ref={calendarRef}
                plugins={[
                  resourceTimelinePlugin,
                  interactionPlugin,
                  dayGridPlugin,
                ]}
                {...calendarConfig}
                headerToolbar={false}
                schedulerLicenseKey="GPL-My-Project-Is-Open-Source"
                resources={[
                  ...FullCalendarTimelineAdapter.adaptResources(
                    selectedResources,
                  ),
                ]}
                events={calendarEvents}
                resourceLabelContent={resourceLabelContent}
                resourceAreaHeaderContent={resourceAreaHeaderContent}
                eventContent={CalendarRenderers.eventContent}
                editable={true}
                droppable={true}
                selectable={true}
                selectMirror={true}
                dayMaxEvents={true}
                slotEventOverlap={false}
                eventOverlap={false}
                eventMaxStack={eventMaxStack}
                eventResizableFromStart={true}
                eventDurationEditable={true}
                dateClick={handleDateClick}
                // Event handlers
                eventResize={handleEventResize}
                eventDrop={handleEventDrop}
                eventClick={handleEventClick}
                height={'calc(100vh - 110px)'}
                viewDidMount={(info) => {
                  handleViewDidMount(info);
                  //  handleReinitializeResizers();
                }}
                datesSet={(dateInfo) => {
                  // handleReinitializeResizers();
                  handleDatesSet(dateInfo);
                }}
                nowIndicator={true}
                nowIndicatorContent={() => {
                  const now = new Date();
                  const timeString = now.toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  });
                  return (
                    <div className="ml-[-21px] w-[55px] justify-center absolute top-[24px] text-[10px] font-medium text-white rounded-[9px] bg-cpl-secondary-light-blue py-[2px] px-[3px]">
                      {timeString}
                    </div>
                  );
                }}
                timeZone="local"
                slotMinHeight={60}
                resourceAreaHeaderClassNames={['my-resource-header']}
              />
            </div>
          </div>
        </div>
      </div>
      <AppointmentDialogContainer
        isOpen={dialogState.isOpen}
        handleDialogClose={handleDialogClose}
        mode={dialogState.mode}
        initialDate={dialogState.initialDate}
        appointment={dialogState.appointment}
        title={
          dialogState.mode === 'create'
            ? 'Create New Appointment'
            : 'Edit Appointment'
        }
        dialogId={dialogState.dialogId}
        // handleOpenDialog={handleOpenDialog}
      />
    </div>
  );
};

export default SimpleResourceTimeline;
