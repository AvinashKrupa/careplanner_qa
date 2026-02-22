import {
  FieldsConfig,
  IUseFieldsConfigHook,
} from '@/pages/Calendar/appointmentTypes';

const UseFieldsConfigHook = ({
  isCancelAppointment,
}: IUseFieldsConfigHook): FieldsConfig => {
  return {
    staffName: {
      isVisible: true,
      fieldName: 'staffName',
      label: 'Staff Name',
      value: '',
      required: false,
    },
    client: {
      isVisible: true,
      fieldName: 'client',
      label: 'Client Name',
      value: '',
      required: false,
    },
    startDate: {
      isVisible: true,
      fieldName: 'startDate',
      label: 'Date & Time',
      value: '',
      required: true,
    },
    startTime: {
      isVisible: true,
      fieldName: 'startTime',
      label: 'From',
      value: '',
      required: true,
    },
    endTime: {
      isVisible: true,
      fieldName: 'endTime',
      label: 'End',
      value: '',
      required: true,
    },
    isRecurring: {
      isVisible: true,
      fieldName: 'isRecurring',
      label: 'Repeat',
      value: '',
      required: true,
    },
    status: {
      isVisible: true,
      fieldName: 'status',
      label: 'Status',
      value: '',
      required: false,
    },
    service: {
      isVisible: true,
      fieldName: 'service',
      label: 'Service',
      value: '',
      required: false,
    },
    title: {
      isVisible: true,
      fieldName: 'title',
      label: 'Title',
      value: '',
      required: true,
    },
    location: {
      isVisible: true,
      fieldName: 'location',
      label: 'Location',
      value: '',
      required: false,
    },
    reason: {
      isVisible: isCancelAppointment,
      fieldName: 'reason',
      label: 'Reason',
      value: '',
      required: false,
    },
    notes: {
      isVisible: true,
      fieldName: 'notes',
      label: 'Notes',
      value: '',
      required: false,
    },
  };
};

export default UseFieldsConfigHook;
