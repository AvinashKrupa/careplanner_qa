import { viewMapping, ViewOption } from '../Scheduler/types';

export const getAvailableViews = (): ViewOption[] => {
  return [
    { value: 'timeGridDay', label: 'Day' },
    { value: 'timeGridWeek', label: 'Week' },
    { value: 'dayGridMonth', label: 'Month' },
    { value: 'customDates', label: viewMapping.customDates },
    { value: 'custom2Day', label: viewMapping.custom2Day },
    { value: 'custom3Day', label: viewMapping.custom3Day },
    { value: 'custom4Day', label: viewMapping.custom4Day },
    { value: 'custom5Day', label: viewMapping.custom5Day },
    { value: 'custom6Day', label: viewMapping.custom6Day },
    { value: 'custom7Day', label: viewMapping.custom7Day },
    { value: 'custom2Week', label: viewMapping.custom2Week },
    { value: 'custom3Week', label: viewMapping.custom3Week },
    { value: 'custom4Week', label: viewMapping.custom4Week },
  ];
};

export const getAvailableMainViews = (): ViewOption[] => {
  return [
    { value: 'timeGridDay', label: 'Day' },
    { value: 'timeGridWeek', label: 'Week' },
    { value: 'dayGridMonth', label: 'Month' },
    { value: 'customDates', label: viewMapping.customDates },
  ];
};
