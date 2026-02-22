import { useCallback, useState } from 'react';
import { useAppointments2 } from '@/pages/Calendar/hooks/useAppointments2';
import { CalendarAppointment } from '@/pages/Calendar/eventTypes';
import { generateEventTitle } from '@/pages/Calendar/utils/calendar.utils';
import { getRandomAppointmentStatus } from '@/pages/Calendar/utils/calenderEvents.utils';
import { formatTimeLabel } from '@/pages/Calendar/adapters/FullCalendarAdapter';
import { getColorFromId } from '@/pages/Calendar/utils/color.utils';
import { ResourceOption } from '../eventManagement';

// Define the event interface for FullCalendar
export interface CalendarEvent {
  id: string;
  start: Date;
  end: Date;
  resourceId: string;
  color?: string;
  appointmentName?: string;
  extendedProps?: {
    type?: string;
    description?: string;
    appointmentId?: string;
    staffIds?: string[];
    clientIds?: string[];
    [key: string]: any;
  };
}

/**
 * useCalendarEvents - A custom hook for fetching and formatting calendar events
 *
 * This hook provides functionality to:
 * 1. Fetch appointments data using the useAppointments2 hook
 * 2. Convert appointment data to the format required by FullCalendar timeline
 * 3. Track loading state during fetching operations
 * 4. Support refreshing cached data when needed
 *
 * The hook maintains the 3-month sliding window caching strategy implemented
 * in the useAppointments2 hook, only keeping appointments for the previous,
 * current, and next month.
 *
 * @returns {Object} An object containing the fetchEvents function and loading state
 */
export const useCalendarEvents = (): {
  isLoading: boolean;
  fetchEvents: (
    start: Date,
    end: Date,
    resources: ResourceOption[],
    isRefresh?: boolean,
  ) => Promise<CalendarEvent[]>;
} => {
  const { getAppointments } = useAppointments2();
  const [isLoading, setIsLoading] = useState(false);

  /**
   * Convert calendar appointments to FullCalendar events
   *
   * This function maps the raw appointment data from the appointments service
   * to the format expected by FullCalendar timeline view, including:
   * - Proper datetime formatting for start/end times
   * - Assigning events to resources based on staff or client IDs
   * - Adding color coding based on appointment type
   * - Including additional metadata in extendedProps for tooltips and modals
   *
   * @param appointments - The raw appointment data from the API
   * @returns An array of formatted CalendarEvent objects
   */
  const mapAppointmentsToEvents = useCallback(
    (
      appointments: CalendarAppointment[],
      selectedStaffIds: string[],
      selectedClientIds: string[],
    ): CalendarEvent[] => {
      const events: CalendarEvent[] = [];
      appointments.forEach((appointment) => {
        const eventType = appointment.appointmentType || '';
        const start = new Date(
          new Date(appointment.startDateTime).getTime() +
            new Date().getTimezoneOffset() * -60000,
        );
        const end = new Date(
          new Date(appointment.endDateTime).getTime() +
            new Date().getTimezoneOffset() * -60000,
        );

        // For each matching staffId, create an event
        if (appointment.staffIds && appointment.staffIds.length > 0) {
          appointment.staffIds.forEach((staffId) => {
            if (selectedStaffIds.includes(staffId)) {
              events.push({
                id: `${appointment.appointmentId}-staff-${staffId}`,
                title: appointment.title || eventType,
                start,
                end,
                appointmentName: generateEventTitle(appointment),
                resourceId: staffId,
                color: getColorFromId(staffId)?.border,
                extendedProps: {
                  type: eventType,
                  description: appointment.notes || `${eventType}`,
                  appointmentId: appointment.appointmentId,
                  staffIds: appointment.staffIds,
                  clientIds: appointment.clientIds,
                  status: getRandomAppointmentStatus(
                    appointment.appointmentType,
                  ),
                  appointmentType: appointment.appointmentType,
                  timeLabel: formatTimeLabel(start, end),
                  borderColor:
                    getColorFromId(staffId ?? 'random-id')?.border ||
                    `var(--color-cpl-primary-blue)`,
                  ...appointment,
                },
              });
            }
          });
        }
        // For each matching clientId, create an event
        if (appointment.clientIds && appointment.clientIds.length > 0) {
          appointment.clientIds.forEach((clientId) => {
            if (selectedClientIds.includes(clientId)) {
              events.push({
                id: `${appointment.appointmentId}-client-${clientId}`,
                title: appointment.title || eventType,
                start,
                end,
                appointmentName: generateEventTitle(appointment),
                resourceId: clientId,
                color: getColorFromId(clientId)?.border,
                extendedProps: {
                  type: eventType,
                  description: appointment.notes || `${eventType}`,
                  appointmentId: appointment.appointmentId,
                  staffIds: appointment.staffIds,
                  clientIds: appointment.clientIds,
                  status: getRandomAppointmentStatus(
                    appointment.appointmentType,
                  ),
                  appointmentType: appointment.appointmentType,
                  timeLabel: formatTimeLabel(start, end),
                  borderColor:
                    getColorFromId(clientId ?? 'random-id')?.border ||
                    `var(--color-cpl-primary-blue)`,
                  ...appointment,
                },
              });
            }
          });
        }
      });
      return events;
    },
    [],
  );

  /**
   * Fetch events for the FullCalendar timeline
   *
   * This function:
   * 1. Takes date range and resources as parameters
   * 2. Separates resources into staff and client IDs
   * 3. Fetches appointments using the useAppointments2 hook
   * 4. Converts appointments to FullCalendar events
   * 5. Handles the isRefresh parameter to force data refresh when needed
   *
   * The function leverages the 3-month sliding window caching strategy implemented
   * in the useAppointments2 hook to optimize performance.
   *
   * @param start - The start date for the visible calendar range
   * @param end - The end date for the visible calendar range
   * @param resources - Array of resources to fetch events for
   * @param isRefresh - Optional flag to force refreshing data from the server
   * @returns Promise resolving to an array of CalendarEvent objects
   */
  const fetchEvents = useCallback(
    async (
      start: Date,
      end: Date,
      resources: ResourceOption[],
      isRefresh: boolean = false,
    ): Promise<CalendarEvent[]> => {
      setIsLoading(true);

      try {
        // Extract staff and client IDs from selected resources
        const staffIds: string[] = [];
        const clientIds: string[] = [];

        resources.forEach((resource) => {
          // In a real application, you would have a more reliable way to identify resource types
          // For now, use a simple convention: staff IDs start with 'staff-' or contain 'staff' in the title
          if (resource.type === 'Staff') {
            staffIds.push(resource.id);
          } else if (resource.type === 'Client') {
            clientIds.push(resource.id);
          }
        });

        // Fetch appointments using the getAppointments method
        const appointments = await getAppointments(
          start,
          end,
          staffIds,
          clientIds,
          isRefresh,
        );

        // Convert appointments to FullCalendar events
        const events = mapAppointmentsToEvents(
          appointments,
          staffIds,
          clientIds,
        );
        return events;
      } catch (error) {
        console.error('Failed to fetch calendar events:', error);
        return [];
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  return {
    fetchEvents,
    isLoading,
  };
};
