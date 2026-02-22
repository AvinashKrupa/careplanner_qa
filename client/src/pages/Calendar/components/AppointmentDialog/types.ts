import {
  Control,
  FieldErrors,
  FieldValues,
  UseFormReturn,
} from 'react-hook-form';
import {
  AppointmentClientAuthorization,
  CalendarAppointment,
} from '../../eventTypes';
import { EditRType } from '../Scheduler/types';
import { Client, IEarningDetails, Staff } from '../User/types';
import { Dispatch, SetStateAction } from 'react';
import { DocumentFormField } from './TabComponents/documents/documentForms/types';
import * as Yup from 'yup';
import { CustomFieldConfig } from './TabComponents/customField/cutomFieldType';

export type AppointmentType =
  | 'Service'
  | 'Drive Time'
  | 'Break Time'
  | 'Unavailable'
  | 'Non-Service';

export interface IclientAuthorizationId {
  clientId?: string;
  clientAuthorizationId?: string;
  clientName?: string;
}

export interface IAppointmentInfo {
  staffName: { id: string; staffName: string }[];
  client: { id: string; clientName: string }[];
  startDate: Date | string;
  startTime: Date | string;
  endTime: Date | string;
  isRecurring: boolean;
  status: string;
  service: string;
  title: string;
  location: string;
  notes: string;
  recurrenceFrequency?: string;
  recurrenceInterval?: number;
  recurrenceDays?: string[];
  recurrenceEndDate?: string;
  recurrenceCount?: number;
  endCondition?: string;
  monthlyOption?: string;
  bymonthday?: number | string;
  bysetpos?: string;
  byweekday?: string;
  clientAuthorizationIds?: AppointmentClientAuthorization[];
  startPoint?: string;
  startingPoint?: string;
  destination?: string;
  totalDistance?: string;
  appointmentFormValues?: string;
  unavailableType?: 'Staff' | 'Client';
  isAbaHr?: boolean;
  isSubstitute?: boolean;
  isFaceToFace?: boolean;
}
export interface StaffVerificationData {
  staffId?: string;
  staffName?: string;
  startTime?: string;
  endTime?: string;
  earningCode?: string;
  isCompleted?: boolean;
  earningDetails?: Array<IEarningDetails>;
  signature?: string;
  location?: {
    latitude: number;
    longitude: number;
  };
  locationDateTime?: string;
  staffverificationid?: string;
}
export interface ClientVerificationData {
  clientId?: string;
  clientName?: string;
  isNoShow?: boolean;
  isCompleted?: boolean;
  signature?: string;
  clientverificationid?: string;
}

export interface IVerification {
  clientVerifications: Array<ClientVerificationData>;
  staffVerifications: Array<StaffVerificationData>;
}

export interface AppointmentFormValues {
  appointmentInfo: IAppointmentInfo;
  verification: IVerification;
  [key: string]: unknown; // for additional dynamic fields
}

export interface IRecurringFieldsInitialValues {
  recurrenceFrequency: string;
  recurrenceInterval: number;
  recurrenceDays: string[];
  recurrenceEndDate: string;
  recurrenceCount: number;
  endCondition: string;
  monthlyOption?: string;
  bymonthday?: number | string;
  bysetpos?: string;
  byweekday?: string;
}

export interface IRecurrenceFields {
  handleRecurringDone?: () => void;
  isEdit?: boolean;
  handleRemovingRrule?: () => void;
}

export interface AppointmentDialogProps {
  onSubmit?: (
    appointment: CalendarAppointment,
    customFields: Record<string, unknown> | null,
    verficationPayload: IVerification | null,
    isCustomFieldsDirty: boolean,
    isVerificationDirty: boolean,
  ) => void;
  onCancel: (appointment: CalendarAppointment) => void;
  mode: 'create' | 'edit';
  initialDate?: Date;
  appointment?: CalendarAppointment;
  onClose: () => void;
  onBack?: () => void;
  appointmentType?: string | null;
  selectedRecurringType?: EditRType;
  setSelectedRecurringType?: (type: EditRType) => void;
  onDelete?: ({ appointment, selectedRecurringType }) => void;
  onDynamicFieldsLoaded: (fields: CustomFieldConfig[]) => void;
  saveCustomFieldsForAppointment: (
    apptId: string,
    customFields?: Record<string, unknown>,
    displayToast?: boolean,
  ) => void;
  updateVerificationAPI: (
    verificationPayloadObj: IVerification,
    appointment: CalendarAppointment,
  ) => Promise<boolean>;
}

export interface AppointmentInfoProps {
  mode: 'create' | 'edit';
  appointment?: CalendarAppointment;
  selectedStaffOptions?: Staff[];
  setSelectedStaffOptions?: Dispatch<SetStateAction<Staff[]>>;
  selectedClientOptions?: Client[];
  setselectedClientOptions?: Dispatch<SetStateAction<Client[]>>;
}

export interface CompleteAndSignedComponentProps {
  id?: string;
  hasCompleted?: boolean;
  isActive?: boolean;
  namePrefix?: string;
  errors?: {
    type: string;
    message: string;
  };
}

export interface StaffVerificationComponentProps {
  staffId?: string;
  staffName: string;
  control: Control<AppointmentFormValues>; // replace 'any' with your form's value type if available
  errors: FieldErrors<AppointmentFormValues>; // likewise, use your specific type if known
  isCompleted: boolean;
  earningCodeOptions?: { label: string; value: string }[];
  handleChangeEarningCode?: (earningCodeId: string, staffId: string) => void;
  handleOnchangeComplete?: (value: boolean) => void;
}

export interface VerificationTabProps {
  appointment?: CalendarAppointment;
  mode?: 'create' | 'edit';
}

export interface ISelectOption {
  label: string;
  value: string;
}

export interface IVerificationFormValues {
  staffVerifications: Array<{
    staffId: string;
    staffName: string;
    startTime?: string;
    endTime?: string;
    earningCode?: string;
    isCompleted?: boolean;
    earningDetails?: Array<{ label: string; value: string }>;
    signature?: string;
    staffverificationid?: string;
  }>;
}

export interface IStaffVerificationDetails {
  id?: string;
  staffId?: string;
  staffName?: string;
  fromTime: Date;
  endTime: Date;
  signature?: string;
  location?: {
    latitude: number;
    longitude: number;
  };
  isCompleted?: boolean;
  locationDateTime?: string;
  appointmentverificationstaffid?: string;
  earningCodeId?: string;
}

export interface IClientVerificationDetails {
  clientId?: string;
  clientName?: string;
  signature?: string;
  appointmentverificationclientid?: string;
}

export interface IAppointmentVerificationResponse {
  verification: {
    appointmentId: string;
    staffDetails: IStaffVerificationDetails[];
    clientDetails: IClientVerificationDetails[];
    organizationId: string;
  };
}

export interface AppointmentHookReturnType<
  TFieldValues extends FieldValues = AppointmentFormValues,
> {
  isEditRtypeDialogOpen: boolean;
  setIsEditRtypeDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  pendingValues: {
    appointmentInfo: CalendarAppointment | null;
    customFields: Record<string, unknown> | null;
    isCustomFieldsDirty: boolean;
    verficationPayload: IVerification | null;
    isVerificationDirty: boolean;
  };
  setPendingValues: React.Dispatch<
    React.SetStateAction<{
      appointmentInfo: CalendarAppointment | null;
      customFields: Record<string, unknown> | null;
      isCustomFieldsDirty: boolean;
      verficationPayload: IVerification | null;
      isVerificationDirty: boolean;
    } | null>
  >;
  activeTab: string;
  setActiveTab: React.Dispatch<React.SetStateAction<string>>;
  formMethods: UseFormReturn<TFieldValues>;
  verificationTabIsDisabled: boolean;
  tabsConfig: Array<{
    value: string;
    label: string;
    description: string;
    icon: JSX.Element;
    disabled: boolean;
  }>;
  customSubmit: (e: React.FormEvent) => Promise<void>;
  handleUpdateVerificationData: () => Promise<boolean>;
  appointmentVerificationData: {
    staffVerifications: StaffVerificationData[];
    clientVerifications: ClientVerificationData[];
  };
  earningCodesMap: Record<
    string,
    Array<ISelectOption & { earningCodeId: string }>
  >;
  setEarningCodesMap: React.Dispatch<
    React.SetStateAction<
      Record<string, Array<ISelectOption & { earningCodeId: string }>>
    >
  >;
}

export type Service = { serviceId: string; serviceName: string };

export type Payer = { payerId: string; payerName: string };

export type FilterCriteria = {
  serviceIds?: string[]; // optional: match any
  payerIds?: string[]; // optional: match any
  date?: Date; // include if within [effective, expiration]
};

export interface IClientAuthorizationServices {
  effectiveDate: string;
  expirationDate: string;
  allowedLimit: number;
  coordinationOfBenefits: string;
  type: string;
  authorizationgroupserviceid: string | number;
  authorizationnumber?: string;
  payerId?: string;
  payerName?: string;
  services: {
    serviceId: string;
    serviceName: string;
  }[];
  clientAuthorizationId: string;
  payerServiceRateInfo?: Array<{
    payerId: string;
    serviceId: string;
    payerBillingCode: string;
    payerUnitSize: string;
    payerRate: number;
  }>;
}

export interface UseDynamicFormFieldsReturn {
  dynamicFields: DocumentFormField[];
  defaultValues: Record<string, unknown>;
  validationSchema: Yup.ObjectSchema<unknown>;
  initialized: boolean;
  isLoading: boolean;
}

export interface DriveTimeAppointmentInfoProps {
  mode: 'create' | 'edit';
  appointment?: CalendarAppointment;
  selectedStaffOptions?: Staff[];
  setSelectedStaffOptions?: Dispatch<SetStateAction<Staff[]>>;
}

export type SignatureValue = {
  signedBy: string;
  signature: string;
  timestamp: string;
};

export type AppointmentCoreValidator = (
  this: Yup.TestContext,
  values: unknown,
) => boolean;

export type GlobalErrorItem = {
  tab: string;
  message: string;
  field?: string;
  type: 'warning' | 'error';
};

export interface ErrorPanelProps {
  activeTab: string;
  formError?: Record<string, GlobalErrorItem> | null;
  docFormError?: Record<string, GlobalErrorItem> | null;
  setErrorCount?: (counts: {
    appointmentInfo: number;
    verification: number;
    documents: number;
    billing: number;
  }) => void;
  setWarningCount?: (counts: {
    appointmentInfo: number;
    verification: number;
    documents: number;
    billing: number;
  }) => void;
}
