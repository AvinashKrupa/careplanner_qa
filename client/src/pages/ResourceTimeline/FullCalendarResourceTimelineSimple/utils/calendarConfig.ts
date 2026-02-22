import { CalendarViewType } from '..';

/**
 * Creates configuration objects for FullCalendar
 */
export const createCalendarConfig = (
  initialView: CalendarViewType,
  slotMinWidth: number,
): any => {
  // // Define header toolbar
  // const headerToolbar = {
  //   left: 'prev,next today',
  //   center: 'title',
  //   right: 'resourceTimelineDay,resourceTimelineWeek,resourceTimelineMonth',
  // };

  // Define view-specific settings
  const viewsConfig = {
    resourceTimelineDay: {
      slotDuration: '00:15:00',
      slotLabelFormat: {
        hour: 'numeric' as const, // Figma style: '11 AM'
        hour12: true,
      },
    },
    resourceTimelineWeek: {
      slotDuration: '01:00:00',
      slotLabelFormat: [
        { day: 'numeric' as const, month: 'numeric' as const }, // top level of time axis
        {
          hour: '2-digit' as const,
          minute: '2-digit' as const,
          hour12: false,
        }, // lower level of time axis
      ],
    },
    resourceTimelineMonth: {
      slotDuration: { days: 1 },
      slotLabelFormat: { day: 'numeric' as const },
    },
  };

  // Time format settings
  const timeFormat = {
    hour: '2-digit' as const,
    minute: '2-digit' as const,
    hour12: false,
  };

  return {
    initialView,
    // headerToolbar,
    views: viewsConfig,
    slotMinWidth,
    resourceAreaWidth: '15%',
    height: '100%',
    eventTimeFormat: timeFormat,
    scrollTime: '08:00:00',
  };
};
