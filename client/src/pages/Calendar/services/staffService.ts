import axiosInstance from '@/services';
import {
  ClientResponse,
  IEarningCode,
  IServicesType,
  IStatusType,
  StaffResponse,
  Staff,
  IDefaultEarningCodes,
} from '../components/User/types';
import { format } from 'date-fns';
import { IClientAuthorizationServices } from '../components/AppointmentDialog/types';
import { API_ENDPOINTS } from './apiEndpoints';

// const ORGANIZATION_ID = 'b8d4efc6-9876-42d7-b040-c7df9a9bd24a';

export const fetchStaff = async (
  organizationId: string,
  page = 1,
  PageSize = 10,
  search = '',
): Promise<StaffResponse> => {
  try {
    const response = await axiosInstance.get(
      `${API_ENDPOINTS.staff.getStaff(organizationId)}?PageNumber=${page}&PageSize=${PageSize}&IsActive=true${search.length ? `&staffName=${search}` : ''}`,
    );

    return response.data[0] || {};
  } catch (error) {
    console.error('Error fetching staff:', error);
    return [];
  }
};

export const fetchAllStaff = async (
  organizationId: string,
): Promise<Staff[]> => {
  try {
    const response = await axiosInstance.get(
      API_ENDPOINTS.staff.getAllStaff(organizationId),
    );

    return response.data || [];
  } catch (error) {
    console.error('Error fetching all staff:', error);
    return [];
  }
};

export const fetchClients = async (
  organizationId: string,
  page = 1,
  PageSize = 10,
  search = '',
  appointmentDate = null,
): Promise<ClientResponse> => {
  try {
    const response = await axiosInstance.get(
      `${API_ENDPOINTS.staff.getClients(organizationId)}?PageNumber=${page}&PageSize=${PageSize}&IsActive=true${appointmentDate ? `&appointmentDate=${format(new Date(appointmentDate), 'yyyy-MM-dd')}` : ''}${search.length ? `&clientName=${search}` : ''}`,
    );
    return response.data[0] || [];
  } catch (error) {
    console.error('Error fetching clients:', error);
    return [];
  }
};

export const fetchServices = async (
  organizationId: string,
): Promise<IServicesType[]> => {
  try {
    const response = await axiosInstance.get(
      API_ENDPOINTS.staff.getServices(organizationId),
    );
    return response.data || [];
  } catch (error) {
    console.error('Error fetching Services:', error);
    return [];
  }
};

export const fetchStatusType = async (
  organizationID: string,
): Promise<IStatusType[]> => {
  try {
    const response = await axiosInstance.get(
      API_ENDPOINTS.staff.getStatusTypes(organizationID),
    );
    return response.data || [];
  } catch (error) {
    console.error('Error fetching StatusType:', error);
    return [];
  }
};

export const getEarningCodeByStaffId = async (
  organizationId: string,
  staffId: string,
): Promise<IEarningCode[]> => {
  try {
    const response = await axiosInstance.get(
      `${API_ENDPOINTS.staff.getEarningCodes(organizationId)}?staffId=${staffId}`,
    );
    return response.data;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const fetchClientAuthorizationServices = async (
  organizationId: string,
  clientId: string,
  appointmentDate: Date | string,
): Promise<IClientAuthorizationServices[]> => {
  try {
    const response = await axiosInstance.get(
      `${API_ENDPOINTS.staff.getClientAuthorizations(organizationId)}?ClientId=${clientId}&AppointmentDate=${format(new Date(appointmentDate), 'yyyy-MM-dd')}`,
    );

    return response.data || [];
  } catch (error) {
    console.error('Error fetching Services by Client:', error);
    return [];
  }
};

export const fetchClientsByService = async (
  organizationId: string,
  serviceId: string,
  appointmentDate: string,
): Promise<ClientResponse> => {
  try {
    const response = await axiosInstance.get(
      `${API_ENDPOINTS.staff.getClients(organizationId)}?ServiceId=${serviceId}&PageNumber=1&AppointmentDate=${format(appointmentDate, 'yyyy-MM-dd')}&PageSize=10`,
    );
    return response.data?.[0] || [];
  } catch (error) {
    console.error('Error fetching Clients by Service:', error);
    return [];
  }
};

export const getDefaultEarningCode = async (
  organizationId: string,
): Promise<IDefaultEarningCodes[]> => {
  try {
    const response = await axiosInstance.get(
      API_ENDPOINTS.staff.getDefaultEarningCode(organizationId),
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching default earning code:', error);
    throw error;
  }
};
