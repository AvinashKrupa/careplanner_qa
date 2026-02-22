export const statusOptions = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'cancelled', label: 'Cancelled' },
];

export const serviceOptions = [
  { value: '2 on 1 ABA therapy', label: '2 on 1 ABA therapy' },
];

export const fTestingOptions = [{ value: 'testing', label: 'Testing' }];

export const recOptions = [
  { value: 'testing1', label: 'Testing1' },
  { value: 'testing2', label: 'Testing2' },
];

export const appointmentTypes = [
  {
    label: 'Service',
    value: 'Service',
    bg: 'bg-cpl-service',
    border: 'border-cpl-service-border',
    active: true,
  },
  {
    label: 'Drive Time',
    value: 'Drive Time',
    bg: 'bg-cpl-drive-time',
    border: 'border-cpl-drive-time-border',
    active: true,
  },
  {
    label: 'Break Time',
    value: 'Break Time',
    bg: 'bg-cpl-break-time',
    border: 'border-cpl-break-time-border',
    active: true,
  },
  {
    label: 'Unavailable',
    value: 'Unavailable',
    bg: 'bg-cpl-unavailable',
    border: 'border-cpl-unavailable-border',
    active: true,
  },
];

export const weeksOfMonth = [
  { label: 'First', value: '1' },
  { label: 'Second', value: '2' },
  { label: 'Third', value: '3' },
  { label: 'Fourth', value: '4' },
  { label: 'Last', value: '-1' },
];
