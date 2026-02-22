import axiosInstance from '@/services';
import { API_ENDPOINTS } from './apiEndpoints';

export interface UserPreferencePayload {
  userId: string;
  calendarPined: boolean;
  expandedView: boolean;
}
export interface UserDetailsResponse {
  staffId?: string;
  [key: string]: any;
}

export const getUserPreference = async (
  userId: string,
): Promise<UserPreferencePayload | null> => {
  const response = await axiosInstance.get(
    API_ENDPOINTS.auth.getUserPreference,
  );
  return response.data ?? null;
};

export const saveUserPreference = async (
  payload: UserPreferencePayload,
): Promise<void> => {
  await axiosInstance.post(API_ENDPOINTS.auth.getUserPreference, payload);
};

export const fetchUserDetails =
  async (): Promise<UserDetailsResponse | null> => {
    try {
      const response = await axiosInstance.get(
        API_ENDPOINTS.auth.getUserDetails,
      );
      return response.data || null;
    } catch (error) {
      console.error('Error fetching user details:', error);
      return null;
    }
  };
