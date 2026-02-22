export const useCalendarView = (routeView?: string) => {
  switch (routeView) {
    case 'month':
      return 'dayGridMonth';
    case 'week':
      return 'timeGridWeek';
    case 'day':
      return 'timeGridDay';
    case 'list':
      return 'listMonth';
    case 'timeline':
      return 'resourceTimelineWeek'; // if using the resource timeline plugin
    default:
      return 'dayGridMonth'; // fallback
  }
};
