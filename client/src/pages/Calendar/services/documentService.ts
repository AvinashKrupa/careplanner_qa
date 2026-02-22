import axiosInstance from '../../../services';
import {
  DocumentForm,
  DocumentFormField,
  FormSubmissionPayload,
} from '../components/AppointmentDialog/TabComponents/documents/documentForms/types';
import { API_ENDPOINTS } from './apiEndpoints';

import { uploadFile } from './appointmentService';

export interface DocumentType {
  documentTypeId: string;
  documentTypeName: string;
}

export interface DocumentUploadResponse {
  id: string;
  url?: string;
  name?: string;
  type?: string;
  size?: number;
}

export interface DocumentListItem {
  documentId: string;
  documentName: string;
  documentPath: string;
}

/**
 * Get all documents for a given EntityId.
 * API Example:
 *   GET /document?EntityId=90e35bb2-ba9c-4e06-b4d6-fdef68f62676
 */
export const getDocuments = async (
  entityId: string,
): Promise<DocumentListItem[]> => {
  if (!entityId) return [];

  try {
    const res = await axiosInstance.get(API_ENDPOINTS.document.getDocuments, {
      params: { EntityId: entityId },
      withCredentials: true,
    });
    return res.data as DocumentListItem[];
  } catch (error) {
    console.error('Error fetching documents:', error);
    throw error;
  }
};

/**
 * Fetch available document types from backend
 */
export const getDocumentTypes = async (): Promise<DocumentType[]> => {
  const res = await axiosInstance.get(API_ENDPOINTS.document.getDocumentTypes, {
    withCredentials: true,
  });
  return res.data as DocumentType[];
};

/**
 * Upload a single document. Back-end expects:
 *   FormData keys: DocumentTypeName, DocumentTypeId, File, EntityId
 */
export const uploadDocument = async (
  file: File,
  entityId: string,
): Promise<DocumentUploadResponse> => {
  return uploadFile({
    file,
    entityId,
    SourceSystem: 'careplanner',
    DocumentTypeName: 'AppointmentDocuments',
  });
};

/**
 * Delete a document by ID
 * Example: DELETE /document/{documentId}
 */
export const deleteDocument = async (documentId: string): Promise<void> => {
  if (!documentId)
    throw new Error('documentId is required to delete a document');

  try {
    await axiosInstance.delete(
      API_ENDPOINTS.document.deleteDocument(documentId),
      {
        withCredentials: true,
      },
    );
  } catch (error) {
    console.error(`Error deleting document ${documentId}:`, error);
    throw error;
  }
};

/**
 * Delete a document by Entity ID
 * Example: DELETE /document/{documentId}
 */
export const deleteDocumentByEntity = async (
  entityId: string,
): Promise<void> => {
  if (!entityId) throw new Error('entityId is required to delete a document');

  try {
    await axiosInstance.delete(
      API_ENDPOINTS.document.deleteDocumentByEntity(entityId),
      {
        withCredentials: true,
      },
    );
  } catch (error) {
    console.error(`Error deleting document ${entityId}:`, error);
    throw error;
  }
};

/**
 * Download a document by ID
 * Example: GET /document/{documentId}/downloadfile
 */
export const downloadDocument = async (documentId: string): Promise<Blob> => {
  if (!documentId)
    throw new Error('documentId is required to download a document');

  try {
    const response = await axiosInstance.get(
      API_ENDPOINTS.document.downloadDocument(documentId),
      {
        responseType: 'blob', // 👈 this is key
        withCredentials: true,
      },
    );
    return response.data as Blob;
  } catch (error) {
    console.error(`Error downloading document ${documentId}:`, error);
    throw error;
  }
};

/**
 * Get SAS URL for document preview
 * Get forms for a given appointmentId.
 * Fetches from DOCUMENTS_FORMS_URL and returns parsed JSON.
 */

export async function getFormsByAppointment(
  serviceId: string,
): Promise<{ forms: DocumentForm[] }> {
  try {
    // if (!serviceId) throw new Error('serviceId is required');

    const endpoint = API_ENDPOINTS.document.getForms(
      serviceId?.length ? serviceId : undefined,
    );

    const response = await axiosInstance.get(endpoint, {
      ...(!serviceId?.length && {
        params: {
          appointmentType: 'non-service',
        },
        withCredentials: true,
      }),
    });

    return response.data ?? [];
  } catch (error) {
    console.error('Error fetching forms:', error);
    throw error;
  }
}

export async function getFormByIdAppointment(
  appointmentId: string | number | undefined,
  appointmentFormId: string,
): Promise<DocumentForm> {
  try {
    if (!appointmentFormId) throw new Error('appointmentFormId is required');

    const endpoint = API_ENDPOINTS.document.getFormById(
      appointmentId,
      appointmentFormId,
    );

    const response = await axiosInstance.get(endpoint, {
      withCredentials: true,
    });

    return response.data ?? [];
  } catch (error) {
    console.error('Error fetching form:', error);
    throw error;
  }
}

/**
 * Fetches form fields for a given form ID.
 * Example endpoint:
 * https://app.dev.careplanner.io/gateway/document/form/fields/{organizationId}?FormId={formId}
 */
export async function getFormFieldsByFormId(
  organizationId?: string | null,
  formId?: string | null,
): Promise<DocumentFormField[]> {
  if (!organizationId || !formId) return [];

  try {
    const resp = await axiosInstance.get(
      API_ENDPOINTS.document.getFormFields(organizationId),
      {
        params: { FormId: formId },
        withCredentials: true,
      },
    );

    const data = await resp.data;
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.error('getFormFieldsByFormId error:', err);
    return [];
  }
}

/**
 * Fetches the custom appointment form fields for an organization.
 * Example endpoint:
 * https://app.dev.careplanner.io/gateway/crm/CustomList/id/{listId}?organizationId={orgId}
 */
export async function getFormCustomFieldsAppointment(
  fieldId?: string | null,
  organizationId?: string | null,
): Promise<DocumentFormField[]> {
  if (!organizationId) return [];

  try {
    const resp = await axiosInstance.get(
      API_ENDPOINTS.document.getFormCustomFields(fieldId || ''),
      {
        params: { organizationId: organizationId },
        withCredentials: true,
      },
    );

    const data = await resp.data;
    return data;
  } catch (err) {
    console.error('getFormCustomFieldsAppointment error:', err);
    return [];
  }
}

/* Get SAS URL for document preview
 * Example: GET /document/{documentId}/sasurl
 */
export const getDocumentPreviewUrl = async (
  documentId: string,
): Promise<string> => {
  if (!documentId) {
    throw new Error('documentId is required to get preview URL');
  }

  try {
    const response = await axiosInstance.get(
      API_ENDPOINTS.document.getDocumentPreviewUrl(documentId),
      {},
    );
    return response.data;
  } catch (error) {
    console.error(
      `Error getting preview URL for document ${documentId}:`,
      error,
    );
    throw error;
  }
};

export const addFormToAppointment = async (
  appointmentId: string,
  payload: FormSubmissionPayload,
): Promise<{
  success: boolean;
  message: string;
}> => {
  try {
    const response = await axiosInstance.post(
      API_ENDPOINTS.document.addFormToAppointment(appointmentId),
      payload,
    );

    return response.data;
  } catch (error) {
    console.error(
      `Error getting for form in document ${appointmentId}:`,
      error,
    );
    throw error;
  }
};

export const updateFormToAppointment = async (
  appointmentId: string,
  payload: FormSubmissionPayload,
): Promise<{
  success: boolean;
  message: string;
}> => {
  try {
    const response = await axiosInstance.put(
      API_ENDPOINTS.document.updateFormToAppointment(appointmentId),
      payload,
    );
    return response.data;
  } catch (error) {
    console.error(
      `Error updating form for appointment ${appointmentId}:`,
      error,
    );
    throw error;
  }
};
/**
 * Get forms for a given appointmentId.
 * GET /appointment/{appointmentId}/forms/{organizationId}
 *
 * @param appointmentId - The appointment ID
 * @param organizationId - The organization ID
 * @returns Promise<DocumentForm[]> - Array of forms or mock data if enabled
 */
export async function getForms(
  appointmentId: string | undefined,
  organizationId: string,
): Promise<DocumentForm[]> {
  try {
    if (!organizationId) {
      throw new Error('organizationId is required');
    }

    // Real API call
    const endpoint = `/document/appointment/${appointmentId}/forms/${organizationId}`;

    const response = await axiosInstance.get(endpoint, {
      withCredentials: true,
    });

    return response.data ?? [];
  } catch (error) {
    console.error('Error fetching appointment forms:', error);
    // Fallback to mock data if API fails and mock is enabled

    throw error;
  }
}

/**
 * Delete an appointment form
 * API: DELETE /appointment/{appointmentId}/form
 * Body:
 * {
 *   "TenantId": "...",
 *   "Data": [{ "EntityId": "formId" }]
 * }
 */
export async function deleteForm(
  appointmentId: string,
  organizationId: string,
  formId: string,
): Promise<void> {
  if (!appointmentId) throw new Error('appointmentId required');
  if (!organizationId) throw new Error('organizationId required');
  if (!formId) throw new Error('formId required');

  try {
    await axiosInstance.delete(`/document/appointment/${appointmentId}/form`, {
      data: {
        TenantId: organizationId,
        Data: [{ EntityId: formId }],
      },
      withCredentials: true,
    });
  } catch (error) {
    console.error('Error deleting form:', error);
    throw error;
  }
}
