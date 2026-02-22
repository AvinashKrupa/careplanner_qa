import axiosInstance from '@/services';
import { API_ENDPOINTS } from './apiEndpoints';
import { AxiosResponse } from 'axios';

export interface OrganizationSystemSetting {
  settingName: string;
  settingValue: string;
  isDeleted: boolean;
  systemSettingCategory: string;
}

// Fetch organization system settings (single API for all settings)
export const getOrganizationSystemSettings = async (
  organizationId: string,
): Promise<OrganizationSystemSetting[]> => {
  try {
    const response = await axiosInstance.get<OrganizationSystemSetting[]>(
      API_ENDPOINTS.settings.getOrganizationSystemSettings(organizationId),
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching organization system settings:', error);
    throw error;
  }
};

export const toggleView = async (
  classicView: boolean,
): Promise<AxiosResponse<void>> => {
  try {
    return axiosInstance.post(API_ENDPOINTS.settings.toggleView, {
      ClassicView: classicView,
    });
  } catch (error) {
    console.error('Error toggling view:', error);
    throw error;
  }
};
