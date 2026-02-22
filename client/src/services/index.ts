import { VITE_APP_API_ENDPOINT, VITE_LOGIN_REQUEST } from '@/config';
import * as Sentry from '@sentry/react';

import axios from 'axios';

const serviceURL = VITE_APP_API_ENDPOINT;


const handleSessionExpired = () => {
  sessionStorage.removeItem('authToken');
  // Redirect to login page
  window.location.href = VITE_LOGIN_REQUEST;
};

const axiosInstance = axios.create({
  baseURL: serviceURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface ApiResponse<T> {
  appointmentId: CalendarAppointment | PromiseLike<CalendarAppointment>;
  success: boolean;
  data: T;
  message?: string;
}

/**
 * @START
 * @AXIOS_INTERCEPTORS
 */
axiosInstance.interceptors.request.use(
  async (config) => {
    const token = sessionStorage.getItem("authToken");

    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config; // Return the config with the Authorization header set
  },
  (error) => {
    return Promise.reject(error); // Handle any request errors
  },
);

axiosInstance.interceptors.response.use(
  (response: any) => {
    if (response?.status === 401) {
      // sessionExpired();
      return null;
    }
    if (response?.data?.success === false) {
      Sentry.captureException(response);

      // return null;
    }
    return response;
  },
  (error) => {
    console.error(`Error in api ${error?.config?.url}`, error);
    Sentry.captureException(error);
    if (error.status === 401) {
      handleSessionExpired();
    } else {
      // invokeToast('ERROR', ApiErrorHandler.handleError(error));
    }
    // hideLoader();
    return Promise.reject(error);
  },
);

/**
 * @END
 * @AXIOS_INTERCEPTORS
 */

export default axiosInstance;
