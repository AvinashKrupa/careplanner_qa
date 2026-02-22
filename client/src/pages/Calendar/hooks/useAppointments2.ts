import { useQueryClient } from '@tanstack/react-query';
import { debounce } from 'lodash';
import { fetchAppointmentsForDateRange } from '../services/appointmentService';
import { CalendarAppointment } from '../eventTypes';
import { CalendarView } from '../components/Scheduler/types';
import { groupEventsByTimeSlot } from '../utils/calendar.utils';
import { useOrganization } from '@/hooks/useOrganization';
import { usePermissions } from '../contextProvider/PermissionProvider';
import { Permissions } from '@/lib/permissions';
const MAX_OVERLAPPING_APPOINTMENTS = 3;

// Get all months in range, including buffer months
export const getMonthsInRange = (
  startDate: Date,
  endDate: Date,
): { currentMonths: string[]; extraMonths: string[] } => {
  const allMonths = new Set<string>();
  const currentMonths = new Set<string>();
  const extraMonths = new Set<string>();

  const addMonth = (date: Date, targetSet: Set<string>): void => {
    const monthKey = getMonthKey(date);
    if (!allMonths.has(monthKey)) {
      targetSet.add(monthKey);
      allMonths.add(monthKey);
    }
  };

  // Identify the first and last month involved
  const startMonth = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
  const endMonth = new Date(endDate.getFullYear(), endDate.getMonth(), 1);

  // Add all months in the range to currentMonths
  const current = new Date(startMonth);
  while (current <= endMonth) {
    addMonth(current, currentMonths);
    current.setMonth(current.getMonth() + 1);
  }

  // Add previous month of the start month to extraMonths
  const prevStartMonth = new Date(startMonth);
  prevStartMonth.setMonth(prevStartMonth.getMonth() - 1);
  addMonth(prevStartMonth, extraMonths);

  // Add next month of the end month to extraMonths
  const nextEndMonth = new Date(endMonth);
  nextEndMonth.setMonth(nextEndMonth.getMonth() + 1);
  addMonth(nextEndMonth, extraMonths);

  return {
    currentMonths: Array.from(currentMonths),
    extraMonths: Array.from(extraMonths),
  };
};

const getMonthKey = (date: Date): string => {
  return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
};

export const useAppointments2 = (): {
  getAppointments?: Promise<CalendarAppointment[]>;
  updateWeekAppointments?: CalendarAppointment[];
} => {
  const queryClient = useQueryClient();
  const organizationId = useOrganization().organizationId;
  const { hasPermission } = usePermissions();
  
  const canViewMySchedule = hasPermission(Permissions.MY_SCHEDULE);
  const canViewOtherSchedule = hasPermission(Permissions.OTHER_SCHEDULE);
  
  const shouldFilterByStaffId = canViewMySchedule && !canViewOtherSchedule;
  const loggedInUserId = shouldFilterByStaffId ? sessionStorage.getItem('userId') : null;
  
  // Helper function to generate cache key that includes staffId filter status
  const getCacheKey = (month: string): [string, string, string, string?] => {
    const baseKey: [string, string, string, string?] = ['appointments', organizationId, month];
    if (loggedInUserId) {
      baseKey.push(`staffId:${loggedInUserId}`);
    }
    return baseKey;
  };

  // Function to invalidate any cached months that are outside of the allowed range
  const invalidateOldCachedMonths = (validMonths: Set<string>): void => {
    // Get all existing query keys
    const queryCache = queryClient.getQueryCache();
    const queryKeys = queryCache
      .getAll()
      .filter((query) => {
        const queryKey = query.queryKey;
        // Check if this is an appointments query for a specific month
        // Updated to handle cache keys with optional staffId
        return (
          Array.isArray(queryKey) &&
          queryKey.length >= 3 &&
          queryKey[0] === 'appointments' &&
          queryKey[1] === organizationId &&
          typeof queryKey[2] === 'string' &&
          queryKey[2].match(/^\d{4}-\d{2}$/)
        );
      })
      .map((query) => {
        const queryKey = query.queryKey;
        // Extract month from cache key (could be at index 2 or 3 depending on staffId)
        return queryKey[2] as string;
      });

    // For each month in the cache that's not in our valid months set, remove it
    queryKeys.forEach((monthKey) => {
      if (!validMonths.has(monthKey)) {
        // Remove queries for this month regardless of staffId filter
        queryClient.removeQueries({
          predicate: (query) => {
            const key = query.queryKey;
            return (
              Array.isArray(key) &&
              key[0] === 'appointments' &&
              key[1] === organizationId &&
              key[2] === monthKey
            );
          },
        });
      }
    });
  };

  // âœ… Debounced function to fetch and store missing appointments
  const debouncedFetchAppointments = debounce(
    async (startDate: Date, endDate: Date, resolve, staffId?: string | null) => {
      const { currentMonths, extraMonths } = getMonthsInRange(
        startDate,
        endDate,
      );

      // Create a set of all valid months (current + extra) to keep in the cache
      const validMonthsSet = new Set<string>([
        ...currentMonths,
        ...extraMonths,
      ]);

      // Invalidate any months outside our range
      invalidateOldCachedMonths(validMonthsSet);

      let currentMonthAppts = [];

      // Fetch current month's appointments first
      for (const month of currentMonths) {
        const cacheKey = getCacheKey(month);
        // Check if we need to fetch this month (not in cache or was just invalidated)
        const cachedData = queryClient.getQueryData(cacheKey);
        if (!cachedData) {
          const [year, monthIndex] = month.split('-').map(Number);
          const start = new Date(Date.UTC(year, monthIndex - 1, 1, 0, 0, 0, 0)); // Start of month at 00:00:00.000 UTC
          const end = new Date(Date.UTC(year, monthIndex, 0, 23, 59, 59, 999)); // End of month at 23:59:59.999 UTC
          queryClient.setQueryData(cacheKey, []);
          const appts = await fetchAppointmentsForDateRange(
            organizationId,
            start,
            end,
            staffId || undefined,
          );
          currentMonthAppts = [...currentMonthAppts, ...(appts || [])];
          queryClient.setQueryData(cacheKey, currentMonthAppts || []);
        }
      }

      // Fetch previous and next month's appointments in the background
      const backgroundFetchPromises = extraMonths.map(async (month) => {
        const cacheKey = getCacheKey(month);
        // Check if we need to fetch this month (not in cache or was just invalidated)
        const cachedData = queryClient.getQueryData(cacheKey);
        if (!cachedData) {
          const [year, monthIndex] = month.split('-').map(Number);
          const start = new Date(Date.UTC(year, monthIndex - 1, 1, 0, 0, 0, 0)); // Start of month at 00:00:00.000 UTC
          const end = new Date(Date.UTC(year, monthIndex, 0, 23, 59, 59, 999)); // End of month at 23:59:59.999 UTC
          queryClient.setQueryData(cacheKey, []);
          try {
            const data = await fetchAppointmentsForDateRange(
              organizationId,
              start,
              end,
              staffId || undefined,
            );
            queryClient.setQueryData(cacheKey, data || []);
          } catch (error) {
            console.error(`Failed to fetch appointments for ${month}:`, error);
            queryClient.invalidateQueries({
              queryKey: cacheKey,
            });
          }
        }
      });
      // Deliberately not wait on previous and next month appointments.
      Promise.all(backgroundFetchPromises);

      resolve(currentMonthAppts);
    },
    1000,
  ); // Debounce time: 1000ms

  const fetchMissingMonthsAsync = (
    startDate: Date,
    endDate: Date,
    isRefresh: boolean = false,
  ): Promise<void> => {
    return new Promise<any>((resolve) => {
      if (isRefresh) {
        // If refreshing, invalidate the queries for the months in range first
        const { currentMonths, extraMonths } = getMonthsInRange(
          startDate,
          endDate,
        );
        const monthsToRefresh = [...currentMonths, ...extraMonths];

        // Invalidate each month's query to force a refetch
        monthsToRefresh.forEach((month) => {
          const cacheKey = getCacheKey(month);
          queryClient.removeQueries({
            queryKey: cacheKey,
          });
        });
      }

      debouncedFetchAppointments(startDate, endDate, resolve, loggedInUserId);
    });
  };

  const getAppointments = async (
    startDate: Date,
    endDate: Date,
    selectedStaffIds: string[] = [],
    selectedClientsIds: string[] = [],
    isRefresh: boolean = false,
  ): Promise<CalendarAppointment[]> => {
    const hasSelectedStaff = selectedStaffIds?.length > 0;
    const hasSelectedClients = selectedClientsIds?.length > 0;
    if (!hasSelectedStaff && !hasSelectedClients && !shouldFilterByStaffId) {
      return [];
    }

    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(23, 59, 59, 999);

    const utcStart = new Date(startDate.getTime() - 5.5 * 60 * 60 * 1000);
    const utcEnd = new Date(endDate.getTime() - 5.5 * 60 * 60 * 1000);
    const { currentMonths, extraMonths } = getMonthsInRange(startDate, endDate);

    // Call the fetch function with the refresh flag
    await fetchMissingMonthsAsync(utcStart, utcEnd, isRefresh);

    // Collect appointments from cache (both current months and required extra months)
    const relevantMonths = [...currentMonths, ...extraMonths];
    const allAppointments: CalendarAppointment[] = relevantMonths.flatMap(
      (month) => {
        const cacheKey = getCacheKey(month);
        return queryClient.getQueryData(cacheKey) || [];
      },
    );

    // Filter appointments to only include those within the specified date range
    const filteredAppointments = allAppointments.filter(
      (appointment: CalendarAppointment) => {
        const appointmentStart = new Date(appointment.startDateTime).getTime();
        const appointmentEnd = new Date(appointment.endDateTime).getTime();

        const rangeStart = new Date(utcStart).getTime();

        const rangeEnd = new Date(utcEnd).getTime();

        const appointmentBetween =
          appointmentStart >= rangeStart && appointmentEnd <= rangeEnd;

        // Helper functions to check if any selected ID is present in the appointment's arrays
        const hasSelectedStaffInAppt = selectedStaffIds?.some((staffId) =>
          appointment.staffIds?.includes('' + staffId),
        );
        const hasSelectedClientInAppt = selectedClientsIds?.some((clientId) =>
          appointment.clientIds?.includes('' + clientId),
        );

        if (selectedStaffIds?.length && selectedClientsIds?.length) {
          return (
            appointmentBetween &&
            (hasSelectedStaffInAppt || hasSelectedClientInAppt)
          );
        }
        if (selectedStaffIds?.length) {
          return appointmentBetween && hasSelectedStaffInAppt;
        }
        if (selectedClientsIds?.length) {
          return appointmentBetween && hasSelectedClientInAppt;
        }

        return appointmentBetween;
      },
    );

    return filteredAppointments;
  };

  const updateWeekAppointments = (
    currentView: CalendarView,
    filteredAppointments: CalendarAppointment[],
  ): CalendarAppointment[] => {
    if (currentView === 'timeGridWeek') {
      const displayEvents: CalendarAppointment[] = [];

      const eventMap = groupEventsByTimeSlot(filteredAppointments);
      eventMap.forEach((group) => {
        // Sort events by start time (earliest first)
        group.sort(
          (a, b) =>
            new Date(a.startDateTime).getTime() -
            new Date(b.startDateTime).getTime(),
        );

        const visibleEvents: CalendarAppointment[] = [];
        const hiddenEvents: CalendarAppointment[] = [];

        group.forEach((event, index) => {
          if (index < MAX_OVERLAPPING_APPOINTMENTS) {
            visibleEvents.push(event);
          } else {
            hiddenEvents.push(event);
          }
        });

        if (hiddenEvents.length > 0) {
          const lastVisibleEvent = visibleEvents[visibleEvents.length - 1];

          lastVisibleEvent.overlapCount = hiddenEvents.length;
          lastVisibleEvent.isLastVisible = true;
          lastVisibleEvent.allAppointmentsInGroup = group;
        }
        displayEvents.push(...visibleEvents);
      });
      return displayEvents;
    }
  };
  return { getAppointments, updateWeekAppointments };
};
