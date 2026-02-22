import {
  Control,
  FieldErrors,
  UseFormHandleSubmit,
  UseFormReturn,
  UseFormSetValue,
} from 'react-hook-form';
import {
  AppointmentFormValues,
  IAppointmentVerificationResponse,
} from './components/AppointmentDialog/types';
import { ReactNode } from 'react';
import { CalendarAppointment } from './eventTypes';
import { Client, Staff } from './components/User/types';
import {
  CalendarView,
  EditRType,
  MainCalendarView,
} from './components/Scheduler/types';
import { ApiRuleError } from './components/AppointmentDialog/Error/context/ValidationRules/types';

export interface StaffOption {
  value: string;
  label: string;
}

export interface ClientOption {
  value: string;
  label: string;
  alias?: string;
}

export interface ServiceOption {
  value: string;
  label: string;
}

export interface StatusOption {
  value: string;
  label: string;
}

export interface RecurringRuleObject {
  [key: string]: unknown;
}

export interface UseAppointmentFormHookReturn {
  clientOptions: ClientOption[];
  staffOptions: StaffOption[];
  serviceOptions: ServiceOption[];
  statusOptions: StatusOption[];
  onFormSubmit: (values: AppointmentFormValues) => void;
  handleRecurringDone: () => Promise<void>;
  handleOnchangeRepeat: () => void;
  handleRecurringDialogClose: () => void;
  handleSubmit: UseFormHandleSubmit<AppointmentFormValues>;
  control: Control<AppointmentFormValues>;
  errors: FieldErrors<AppointmentFormValues>;
  recurringDialog: boolean;
  setValue: UseFormSetValue<AppointmentFormValues>;
  isRepeat: boolean;
  showRecurringSummary: boolean;
  setRecurringDialog: (value: boolean) => void;
  staff: {
    staffs: Staff[];
    pageNumber: number;
    hasMore?: boolean;
    isLoading: boolean;
  };
  clients: {
    clients: Client[];
    pageNumber: number;
    hasMore?: boolean;
    isLoading: boolean;
  };
  methods?: UseFormReturn<AppointmentFormValues>;
  isCancelingAppointment?: boolean;
  setIsCancelingAppointment?: (value: boolean) => void;
  fields: IFields;
  isDirty?: boolean;
}

export interface FieldConfig {
  isVisible: boolean;
  fieldName: string;
  label: string;
  required?: boolean;
}

export interface IFields {
  staffName: FieldConfig;
  client: FieldConfig;
  startDate: FieldConfig;
  startTime: FieldConfig;
  endTime: FieldConfig;
  isRecurring: FieldConfig;
  status: FieldConfig;
  service: FieldConfig;
  title: FieldConfig;
  location: FieldConfig;
  reason: FieldConfig;
  notes: FieldConfig;
}

export interface AppointmentsFormProps {
  appointment: CalendarAppointment;
  mode: string;
  fields?: IFields;
  actions: ReactNode;
  hookMethods?: UseAppointmentFormHookReturn;
}

export interface AppointmentSidePanelProps {
  onSubmit: (values: AppointmentFormValues) => void;
  mode: 'edit' | 'create';
  appointment: CalendarAppointment;
  onBack: () => void;
  setIsConfirmationCancelDialog: (value: boolean) => void;
  isCancelAppointment?: boolean;
}

export interface FieldConfig {
  isVisible: boolean;
  fieldName: string;
  label: string;
  value: string;
  required?: boolean;
}

export interface FieldsConfig {
  staffName: FieldConfig;
  client: FieldConfig;
  startDate: FieldConfig;
  startTime: FieldConfig;
  endTime: FieldConfig;
  isRecurring: FieldConfig;
  status: FieldConfig;
  service: FieldConfig;
  title: FieldConfig;
  location: FieldConfig;
  reason: FieldConfig;
  notes: FieldConfig;
}

export interface AppointmentFormCTAsProps {
  isCancelingAppointment: boolean;
  setIsConfirmationCancelDialog: (value: boolean) => void;
  setIsCancelingAppointment: (value: boolean) => void;
  isDisable: boolean;
}
export interface IUseFieldsConfigHook {
  isCancelAppointment?: boolean;
}

export interface AppointmentSummaryDialogProps {
  isOpen: boolean;
  onClose: () => void;
  appointment: CalendarAppointment | null;
  onDelete?: () => void;
  onEdit?: (
    appointment: CalendarAppointment,
    selectedRecurringType?: EditRType,
  ) => void; // Add onEdit prop
}

export interface NormalizedAppointment {
  appointmentId: string | number;
  startDateTime: string | Date;
  extendedProps: CalendarAppointment['extendedProps'] & {
    overlapCount?: number;
    isLastVisible?: boolean;
  };
  raw: CalendarAppointment;
}

export interface AppointmentsContextType {
  appointments: CalendarAppointment[];
  getAllAppointments: (isRefresh?: boolean) => void;
  addAppointments: (
    appointments: CalendarAppointment[],
    syncBackendErrorsToTabs?: (errors: ApiRuleError) => void,
  ) => void;
  updateAppointments: (
    appointments: CalendarAppointment[],
    appointmentEditType?: EditRType,
    reccuranceChanged?: boolean,
  ) => void;
  cancelAppointments: (
    appointments: CalendarAppointment[],
    appointmentEditType?: EditRType,
  ) => void;
  deleteAppointments: (
    appointment: CalendarAppointment[],
    selectedRecurringType?: EditRType,
  ) => void;
  dateRange: { start: Date; end: Date } | undefined;
  setDateRange?: (dateRange: { start: Date; end: Date }) => void;
  onDateChange: (dateRange: { start: Date; end: Date }) => void;
  currentView?: CalendarView;
  setCurrentView: (view: CalendarView) => void;
  mainCalendarView?: MainCalendarView;
  setMainCalendarView: (view: MainCalendarView) => void;
  updateAppointmentFromVerificaton?: (
    appointment: CalendarAppointment,
    verificationPayload?: IAppointmentVerificationResponse,
  ) => Promise<void>;
  updateAppointment?: (
    appointment: CalendarAppointment,
    appointmentEditType?: EditRType,
    reccuranceChanged?: boolean,
  ) => void;
  getAppointmentByIDLocal?: (
    appointmentId: string,
  ) => Promise<CalendarAppointment | null>;
  getAppointmentVerificationLocal?: (
    appointmentId: string,
  ) => Promise<IAppointmentVerificationResponse | null>;
  loading?: boolean;
  handleLoading?: (isLoading: boolean) => void;
}

export interface AppointmentsProviderProps {
  children: ReactNode;
}
