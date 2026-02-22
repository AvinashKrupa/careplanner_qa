export interface CalendarPreferences {
  billable: boolean;
  timeRange: {
    from: string;
    to: string;
  };
  appointmentTypes: {
    service: boolean;
    nonService: boolean;
    breakTime: boolean;
    driveTime: boolean;
    unavailable: boolean;
  };
  status: {
    incomplete: boolean;
    excludeCancelled: boolean;
    completed: boolean;
  };
  layout: 'grid' | 'timeline';
  weekType: 'workWeek' | 'fullWeek';
}
