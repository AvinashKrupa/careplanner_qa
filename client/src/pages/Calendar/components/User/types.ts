import { ReactNode } from 'react';
import { CustomFieldConfig } from '../AppointmentDialog/TabComponents/customField/cutomFieldType';

export interface StaffResponse {
  staffs: Staff[];
  pageNumber: number;
  pageSize: number;
  totalCount?: number;
  hasMore?: boolean;
  isLoading?: boolean;
  search?: string;
}

export interface Staff {
  staffId: string;
  staffName: string;
}

export interface ClientResponse {
  clients: Client[];
  pageNumber: number;
  pageSize: number;
  totalCount?: number;
  hasMore?: boolean;
  isLoading?: boolean;
  search?: string;
}

export interface Client {
  clientId: string;
  clientName: string;
}

export interface PaginationState {
  isLoading: boolean;
}

export interface User {
  id: string;
  name: string;
  selected: boolean;
}

export interface ITeams {
  id: string;
  name: string;
  selected: boolean;
}

export interface GetOptionsProps {
  page?: number;
  pageSize?: number;
  search?: string;
  append?: boolean;
  appointmentDate?: Date | string;
}

// Interface for parsed organization configuration (from system settings API)
export interface OrganizationConfiguration {
  staffSignatureRequirement: string | null;
  isVerificationTimeSyncEnabled: boolean;
}

export interface CRMContextType {
  staff: StaffResponse;
  clients: ClientResponse;
  teams: ITeams[];
  services?: IServicesType[];
  statusType?: IStatusType[];
  selectedStaffIds?: string[];
  setSelectedStaffIds?: (s: string[]) => void | string[];
  selectedClientsIds?: string[];
  setSelectedClientsIds?: (s: string[]) => void | string[];
  selectedTeamsIds?: string[];
  setSelectedTeamsIds?: (s: string[]) => void;
  isSelectedOrNot?: (
    activeTab: 'Staff' | 'Client' | 'Teams',
    user: User,
  ) => boolean;
  getStaffs: (props: GetOptionsProps) => void;
  getClients: (props: GetOptionsProps) => void;
  clientSearch?: string;
  staffSearch?: string;
  setStaffSearch?: (value: string) => void;
  setClientSearch?: (value: string) => void;
  getTeams?: (searchQuery: string) => void;
  organizationConfiguration?: OrganizationConfiguration | null;
  getEarningCodeByStaffIdLocal?: (staffId: string) => Promise<IEarningCode[]>;
  customFieldConfigs?: CustomFieldConfig[] | null;
  fetchCustomFieldConfigs?: (module: string) => Promise<CustomFieldConfig[]>;
  defaultEarningCodes?: IDefaultEarningCodes;
}

export interface CRMProviderProps {
  children: ReactNode;
}

export interface IServicesType {
  serviceName: string;
  serviceId: string;
}

export interface IStatusType {
  statusId: string;
  statusName: string;
  allowtocomplete?: boolean;
  cancellation?: boolean;
  isbillable?: boolean;
  noterequired?: boolean;
  payable?: boolean;
}

export interface IEarningDetails {
  earningcodeid?: string;
  id?: string;
  earningCode: string;
  fromDate?: Date | string;
  toDate?: Date | string;
  rate?: number;
  note?: string;
  label?: string;
  value?: string;
  earningCodeId?: string;
}

export interface IEarningCode {
  staffId?: string;
  staffName?: string;
  earningDetails?: IEarningDetails[];
}

export interface IDefaultEarningCodes {
  payrollDefaultEarningCodeId: string;
  organizationId: string;
  nonServiceAppointment: string;
  driveTimeAppointment: string;
  breakTimeAppointment: string;
  isActive: boolean;
  isDeleted: boolean;
}
