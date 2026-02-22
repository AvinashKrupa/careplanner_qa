// src/services/calendarService.ts
import axiosInstance, { ApiResponse } from '../../../services';
import { IAppointmentVerificationResponse } from '../components/AppointmentDialog/types';
import { EditRType } from '../components/Scheduler/types';
import { CalendarAppointment } from '../eventTypes';
import { recurringTypes } from '../utils/recurringAppointments.utils';
import { DocumentUploadResponse } from './documentService';
import { API_ENDPOINTS } from './apiEndpoints';

// // Helper to format date as local ISO string (YYYY-MM-DDTHH:mm:ss.sss)
// const toLocalISOString = (date: Date) => {
//   const pad = (n: number) => n.toString().padStart(2, '0');
//   return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}.${date.getMilliseconds().toString().padStart(3, '0')}`;
// };

export const fetchAppointmentsForDateRange = async (
  organizationID: string,
  startDate: Date,
  endDate: Date,
  staffId?: string,
): Promise<CalendarAppointment[]> => {
  try {
    // Ensure startDate and endDate are in UTC and use toISOString()
    const utcStart = new Date(startDate.getTime());
    const utcEnd = new Date(endDate.getTime());
    let url = `${API_ENDPOINTS.appointment.getAppointments(organizationID)}?startdate=${utcStart.toISOString()}&enddate=${utcEnd.toISOString()}`;

    // Add staffId parameter if provided
    if (staffId) {
      url += `&staffId=${staffId}`;
    }
    const response =
      await axiosInstance.get<ApiResponse<CalendarAppointment[]>>(url);

    return response?.data;
  } catch (error) {
    console.error('Error fetching appointments:', error);
    return [];
  }
};

export const addAppointment = async (
  organizationId: string,
  appointment: CalendarAppointment,
): Promise<string> => {
  try {
    delete appointment['extendedProps'];
    const response = await axiosInstance.post<ApiResponse<CalendarAppointment>>(
      API_ENDPOINTS.appointment.createAppointment(organizationId),
      appointment,
    );
    return response.data;
  } catch (error) {
    console.error('Error adding appointment:', error);
    throw error;
  }
};

export const updateAppointment = async (
  organizationId: string,
  appointment: CalendarAppointment,
  appointmentEditType?: EditRType,
  reccuranceChanged?: boolean,
): Promise<CalendarAppointment> => {
  try {
    delete appointment['staffs'];
    delete appointment['clients'];
    delete appointment['extendedProps'];

    // Based on appointmentType we need to update appointment differently
    switch (appointment.appointmentType) {
      case 'Drive Time': {
        delete appointment['clientIds'];
        delete appointment['clientAuthorizationIds'];
        break;
      }
      case 'Break Time': {
        delete appointment['clientIds'];
        delete appointment['clientAuthorizationIds'];
        break;
      }
      case 'Unavailable': {
        if (appointment.staffIds?.length) {
          delete appointment['clientIds'];
          delete appointment['clientAuthorizationIds'];
        }
        break;
      }
    }

    const response = await axiosInstance.put<ApiResponse<CalendarAppointment>>(
      `${API_ENDPOINTS.appointment.updateAppointment(appointment.appointmentId, organizationId)}${appointmentEditType?.length ? `?AppointmentEditType=${appointmentEditType}` : ''}${appointmentEditType?.length ? `&ReccuranceChanged=${reccuranceChanged}` : ''}`,
      appointment,
    );
    return response.data;
  } catch (error) {
    console.error('Error updating appointment:', error);
    throw error;
  }
};

export const deleteAppointment = async (
  organizationId: string,
  appointmentId: string,
  selectedRecurringType?: EditRType,
): Promise<void> => {
  try {
    await axiosInstance.delete(
      `${API_ENDPOINTS.appointment.deleteAppointment(appointmentId, organizationId)}${recurringTypes.map((r) => r.value)?.includes(selectedRecurringType) ? `?AppointmentDeleteType=${selectedRecurringType}` : ''}`,
    );
  } catch (error) {
    console.error('Error deleting appointment:', error);
    throw error;
  }
};

export const cancelAppointment = async (
  organizationId: string,
  appointment: CalendarAppointment,
  selectedRecurringType?: EditRType,
): Promise<void> => {
  try {
    await axiosInstance.delete(
      `${API_ENDPOINTS.appointment.cancelAppointment(appointment?.appointmentId, organizationId)}?statusid=${appointment?.status}&notes=${appointment?.notes || ''}&IsRecuuring=${!!appointment?.appointmentmetadataid}${recurringTypes.map((r) => r.value)?.includes(selectedRecurringType) ? `&recurring_tag=${selectedRecurringType}` : ''}`,
    );
  } catch (error) {
    console.error('Error deleting appointment:', error);
    throw error;
  }
};

export const getAppointmentByID = async (
  organizationId: string,
  appointmentId: string,
): Promise<CalendarAppointment[]> => {
  try {
    const response = await axiosInstance.get(
      API_ENDPOINTS.appointment.getAppointmentById(
        appointmentId,
        organizationId,
      ),
    );
    return [
      {
        ...response.data?.[0],
        appointmentmetadataid:
          response.data?.[0]?.appointmentMetaDatas?.[0]?.appointmentMetaDataId,
      },
    ];
  } catch (error) {
    console.error('Error deleting appointment:', error);
    throw error;
  }
};

export const updateAppointmentVerification = async (
  organizationId: string,
  appointmentId: string,
  verificationData: IAppointmentVerificationResponse,
): Promise<{ success: boolean }> => {
  try {
    const response = await axiosInstance.put<{ success: boolean }>(
      API_ENDPOINTS.verification.updateVerification(
        appointmentId,
        organizationId,
      ),
      verificationData,
    );
    return response.data;
  } catch (error) {
    console.error('Error updating appointment verification:', error);
    throw error;
  }
};

export const createAppointmentVerification = async (
  organizationId: string,
  appointmentId: string,
  verificationData: IAppointmentVerificationResponse,
): Promise<{ success: boolean }> => {
  try {
    const response = await axiosInstance.post<{ success: boolean }>(
      API_ENDPOINTS.verification.createVerification(
        appointmentId,
        organizationId,
      ),
      verificationData,
    );
    return response.data;
  } catch (error) {
    console.error('Error creating appointment verification:', error);
    throw error;
  }
};

export const getAppointmentVerification = async (
  organizationId: string,
  appointmentId: string,
): Promise<IAppointmentVerificationResponse> => {
  try {
    const response = await axiosInstance.get(
      API_ENDPOINTS.verification.getVerification(appointmentId, organizationId),
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching appointment verification:', error);
    throw error;
  }
};

export interface UploadSignaturePayload {
  file: File | Blob;
  entityId: string;
  DocumentTypeName: string;
}

export interface UploadFilePayload {
  file: File | Blob;
  entityId: string;
  documentTypeId?: string;
  SourceSystem?: string;
  DocumentTypeName?: string;
}

// Upload file (document or signature) Generic function
export const uploadFile = async (
  payload: UploadFilePayload,
): Promise<DocumentUploadResponse> => {
  try {
    const formData = new FormData();
    formData.append('File', payload.file);
    formData.append('EntityId', payload.entityId);

    formData.append('IsFolder', 'false');
    formData.append('SourceSystem', payload.SourceSystem || 'careplanner');
    formData.append('DocumentTypeName', payload.DocumentTypeName || '');

    const response = await axiosInstance.post('/document/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    console.error('Error uploading file:', error);
    throw error;
  }
};

export const updateFile = async (
  payload: UploadFilePayload,
  id: string,
): Promise<DocumentUploadResponse> => {
  try {
    const formData = new FormData();
    formData.append('file', payload.file);
    formData.append('modifiedBy', payload.entityId);

    const response = await axiosInstance.put(
      `/document/signature/${id}`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        withCredentials: true,
      },
    );
    return response.data;
  } catch (error) {
    console.error('Error updating file:', error);
    throw error;
  }
};

export const uploadSignature = async (
  payload: UploadSignaturePayload,
): Promise<void> => {
  try {
    await uploadFile({
      ...payload,
    });
  } catch (error) {
    console.error('Error uploading signature:', error);
    throw error;
  }
};

export const updateSignature = async (
  payload: UploadSignaturePayload,
  id: string,
): Promise<void> => {
  try {
    await updateFile(payload, id);
  } catch (error) {
    console.error('Error updating signature:', error);
    throw error;
  }
};

export const deleteSignature = async (id: string): Promise<void> => {
  try {
    await axiosInstance.delete(`/document/signature/${id}`);
  } catch (error) {
    console.error('Error deleting signature:', error);
    throw error;
  }
};

export const getUploadedDocument = async (
  entityId: string,
): Promise<ArrayBuffer> => {
  try {
    const response = await axiosInstance.get(
      API_ENDPOINTS.appointment.downloadDocument(entityId),
      {
        responseType: 'arraybuffer',
      },
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching appointment verification:', error);
    throw error;
  }
};
