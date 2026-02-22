import { useState, useCallback, useRef, useEffect, useContext } from 'react';
import { useCalendarEvents } from './useCalendarEvents';
import { CalendarViewType } from '../index';
import FullCalendar from '@fullcalendar/react';
import { ResourceOption } from '../eventManagement';
import { AppointmentsContext } from '@/pages/Calendar/contextProvider/AppointmentContextProvider';
import { CalendarAppointment } from '@/pages/Calendar/eventTypes';

// Define event type for better type safety
export interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end: string;
  resourceId: string;
  color?: string;
  extendedProps?: Record<string, any>;
}

export interface CreateEditDialogState {
  isOpen: boolean;
  mode: 'create' | 'edit';
  initialDate?: Date;
  appointment?: CalendarAppointment;
  position?: { x: number; y: number };
  dialogId: string;
}

export interface UseCalendarStateProps {
  initialView: CalendarViewType;
  selectedResources: ResourceOption[];
}

/**
 * Custom hook to manage calendar state and event fetching logic
 */
export const useCalendarState = ({
  initialView,
  selectedResources,
}: UseCalendarStateProps): {
  calendarRef: React.RefObject<FullCalendar | null>;
  calendarEvents: CalendarEvent[];
  currentView: CalendarViewType;
  eventMaxStack: number;
  slotMinWidth: number;

  updateEventMaxStack: (value: number) => void;
  updateSlotMinWidth: (value: number) => void;
  handleDatesSet: (dateInfo: { start: Date; end: Date }) => void;
  handleEventResize: (info: any) => void;
  handleEventDrop: (info: any) => void;
  handleEventClick: (info: any) => void;
  handleViewDidMount: (info: any) => void;
  dialogState: CreateEditDialogState;
  openCreateAppointmentDialog: () => void;
  handleDialogClose: () => void;
  handleDateClick: (info: any) => void;
} => {
  // Calendar refs and state
  const calendarRef = useRef<FullCalendar | null>(null);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);
  const [currentView, setCurrentView] = useState<CalendarViewType>(initialView);
  const [eventMaxStack, setEventMaxStack] = useState<number>(2);
  const [slotMinWidth, setSlotMinWidth] = useState<number>(45);
  const { onDateChange, dateRange, appointments } =
    useContext(AppointmentsContext);

  const [dialogState, setDialogState] = useState<{
    isOpen: boolean;
    mode: 'create' | 'edit';
    initialDate?: Date;
    appointment?: CalendarAppointment;
    position?: { x: number; y: number };
    dialogId: string;
  }>({
    isOpen: false,
    mode: 'create',
    dialogId: 'createAppointmentDialog',
  });

  // Get event fetching function from calendar events hook
  const { fetchEvents } = useCalendarEvents();

  // Function to fetch events and update state
  const fetchCalendarEvents = useCallback(
    async (
      start: Date,
      end: Date,
      isRefresh: boolean = false,
      selectedResourcesInner,
    ) => {
      if (selectedResourcesInner.length === 0) {
        setCalendarEvents([]);
        return [];
      }

      try {
        const events = await fetchEvents(
          start,
          end,
          selectedResourcesInner,
          isRefresh,
        );

        setCalendarEvents(events);
        return events;
      } catch (error) {
        console.error('Error fetching events:', error);
        setCalendarEvents([]);
        return [];
      }
    },
    [],
  );

  // Function to update eventMaxStack in the current view
  const updateEventMaxStack = useCallback((value: number) => {
    setEventMaxStack(value);

    if (calendarRef.current) {
      const calendar = calendarRef.current.getApi();
      // Apply the change - this requires a full calendar rerender
      calendar.setOption('eventMaxStack', value);
    }
  }, []);

  // Function to update slot width in the current view
  const updateSlotMinWidth = useCallback((value: number) => {
    setSlotMinWidth(value);

    if (calendarRef.current) {
      const calendar = calendarRef.current.getApi();
      // Update the slotMinWidth property
      calendar.setOption('slotMinWidth', value);
    }
  }, []);

  // Handle date range changes
  const handleDatesSet = useCallback(
    (dateInfo: { start: Date; end: Date }) => {
      // Save the current date range
      onDateChange({
        start: new Date(dateInfo.start),
        end: new Date(dateInfo.end),
      });

      // Fetch events for the new date range
      fetchCalendarEvents(
        dateInfo.start,
        dateInfo.end,
        false,
        selectedResources,
      );
    },
    [selectedResources],
  );

  // Fetch events when selected resources change using the current date range
  useEffect(() => {
    // Only fetch if we have a valid date range
    if (dateRange.start && dateRange.end) {
      fetchCalendarEvents(
        dateRange.start,
        dateRange.end,
        false,
        selectedResources,
      );
    }
  }, [selectedResources, dateRange, appointments]);

  // Event handlers for calendar events
  const handleEventResize = useCallback((info: any) => {
    const { event, oldEvent } = info;

    console.log('Event resized:', {
      id: event.id,
      title: event.title,
      newStart: event.start,
      newEnd: event.end,
      oldStart: oldEvent.start,
      oldEnd: oldEvent.end,
    });

    // Here you would typically update your backend with the new event times
  }, []);

  const handleEventDrop = useCallback((info: any) => {
    const { event, oldEvent, oldResource } = info;

    console.log('Event moved:', {
      id: event.id,
      title: event.title,
      newStart: event.start,
      newEnd: event.end,
      oldStart: oldEvent.start,
      oldEnd: oldEvent.end,
      newResourceId: event.getResources()[0]?.id,
      oldResourceId: oldResource?.[0]?.id,
    });

    // Here you would typically update your backend with the new event times and resource
  }, []);

  const handleEventClick = useCallback(
    (info: any) => {
      console.log('Event clicked:', {
        id: info.event.id,
        title: info.event.title,
        start: info.event.start,
        end: info.event.end,
        resourceId: info.event.getResources()[0]?.id,
      });
    },
    [selectedResources],
  );

  const handleViewDidMount = useCallback((info: any) => {
    setCurrentView(info.view.type as CalendarViewType);
  }, []);

  const openCreateAppointmentDialog = (): void => {
    setDialogState({
      isOpen: true,
      mode: 'create',
      initialDate: new Date(),
      dialogId: 'createAppointmentDialog',
    });
  };
  const handleDateClick = (info: any): void => {
    setDialogState({
      isOpen: true,
      mode: 'create',
      initialDate: new Date(info.date),
      dialogId: 'createAppointmentDialog',
    });
  };
  const handleDialogClose = (): void => {
    setDialogState((prev) => ({ ...prev, isOpen: false }));
  };

  return {
    calendarRef,
    calendarEvents,
    currentView,
    eventMaxStack,
    slotMinWidth,
    updateEventMaxStack,
    updateSlotMinWidth,
    handleDatesSet,
    handleEventResize,
    handleEventDrop,
    handleEventClick,
    handleViewDidMount,
    dialogState,
    openCreateAppointmentDialog,
    handleDialogClose,
    handleDateClick,
  };
};
