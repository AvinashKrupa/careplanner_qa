import axiosInstance from '@/services';
import { API_ENDPOINTS } from './apiEndpoints';

export interface BillingDetails {
  clientId: string;
  payerName?: string;
  payerType?: string;
  billingMinutes?: number;
  units?: number;
  billingCode?: string;
  rate?: number;
  charge?: number;
  distance?: string;
  placeOfService?: string;
  serviceFacility?: string;
  renderingProvider?: string;
  modifier1?: string;
  modifier2?: string;
  modifier3?: string;
  modifier4?: string;
  unitSize?: string;
}

export interface BillingResponse {
  appointmentId: string;
  billingDetails: BillingDetails[];
}

export interface DropdownOption {
  ids: string;
  name: string;
}

export interface ClientBilling {
  clientId: string;
  clientName: string;
  payerId: string;
  billingCode: string;
  payerChargeRate: string;
  placeOfService: string;
  serviceFacility: string;
  renderingProvider: string;
  modifier1: string;
  modifier2: string;
  modifier3: string;
  modifier4: string;
  billingMinutes: string;
  units: string;
  distance: number;
  rate: number;
  charge: number;
}

export interface AppointmentBillingResponse {
  clientBilling: ClientBilling[];
}

/** Place of Service */
export const getPlaceOfServiceList = async (): Promise<DropdownOption[]> => {
  try {
    const response = await axiosInstance.get<DropdownOption[]>(
      API_ENDPOINTS.billing.getPlaceOfService,
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching Place of Service list:', error);
    return [];
  }
};

/** Service Facility */
export const getServiceFacilityList = async (): Promise<DropdownOption[]> => {
  try {
    const response = await axiosInstance.get<DropdownOption[]>(
      API_ENDPOINTS.billing.getServiceFacility,
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching Service Facility list:', error);
    return [];
  }
};

/** Rendering Provider */
export const getRenderingProviderList = async (): Promise<DropdownOption[]> => {
  try {
    const response = await axiosInstance.get<DropdownOption[]>(
      API_ENDPOINTS.billing.getRenderingProvider,
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching Rendering Provider list:', error);
    return [];
  }
};

/** Modifier Codes */
export const getModifierCodeList = async (): Promise<DropdownOption[]> => {
  try {
    const response = await axiosInstance.get<DropdownOption[]>(
      API_ENDPOINTS.billing.getModifierCode,
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching Modifier Code list:', error);
    return [];
  }
};

export const getAppointmentBilling = async (
  appointmentId: string,
  organizationId: string,
): Promise<AppointmentBillingResponse> => {
  try {
    const response = await axiosInstance.get<AppointmentBillingResponse>(
      API_ENDPOINTS.billing.getAppointmentBilling(
        appointmentId,
        organizationId,
      ),
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching appointment billing:', error);
    throw error;
  }
};

export const saveAppointmentBilling = async (
  appointmentId: string,
  organizationId: string,
  payload: AppointmentBillingResponse,
) => {
  try {
    const response = await axiosInstance.post(
      API_ENDPOINTS.billing.createAppointmentBilling(
        appointmentId,
        organizationId,
      ),
      payload,
    );

    return response.data;
  } catch (error) {
    console.error('Error saving appointment billing:', error);
    throw error;
  }
};

export const updateAppointmentBilling = async (
  appointmentId: string,
  organizationId: string,
  payload: AppointmentBillingResponse,
) => {
  try {
    const response = await axiosInstance.put(
      API_ENDPOINTS.billing.updateAppointmentBilling(
        appointmentId,
        organizationId,
      ),
      payload,
    );

    return response.data;
  } catch (error) {
    console.error('Error updating appointment billing:', error);
    throw error;
  }
};
