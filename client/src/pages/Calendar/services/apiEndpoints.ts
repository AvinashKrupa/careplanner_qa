/**
 * Centralized API Endpoints for Calendar Services
 * This file consolidates all API URLs used across the services folder
 * to enable easy tracking and management of API calls from the frontend
 */

export const API_ENDPOINTS = {
  // Appointment Service
  appointment: {
    getAppointments: (organizationID: string) =>
      `/appointment/organization/${organizationID}`,
    getAppointmentById: (appointmentId: string, organizationId: string) =>
      `/appointment/${appointmentId}/organization/${organizationId}`,
    createAppointment: (organizationId: string) =>
      `/appointment/organization/${organizationId}`,
    updateAppointment: (appointmentId: string, organizationId: string) =>
      `/appointment/${appointmentId}/organization/${organizationId}`,
    deleteAppointment: (appointmentId: string, organizationId: string) =>
      `/appointment/${appointmentId}/organization/${organizationId}`,
    cancelAppointment: (appointmentId: string, organizationId: string) =>
      `/appointment/cancel/${appointmentId}/organization/${organizationId}`,
    downloadDocument: (entityId: string) => `/document/${entityId}/Download`,
  },

  // Appointment Verification
  verification: {
    getVerification: (appointmentId: string, organizationId: string) =>
      `/appointment/${appointmentId}/verification/organization/${organizationId}`,
    updateVerification: (appointmentId: string, organizationId: string) =>
      `/appointment/${appointmentId}/verification/organization/${organizationId}`,
    createVerification: (appointmentId: string, organizationId: string) =>
      `/appointment/${appointmentId}/verification/organization/${organizationId}`,
  },

  // Document Management
  document: {
    getDocuments: '/document',
    getDocumentTypes: '/document/documenttype',
    uploadDocument: '/document/upload',
    deleteDocument: (documentId: string) => `/document/${documentId}`,
    deleteDocumentByEntity: (entityId: string) =>
      `/documentbyEntity/${entityId}`,
    downloadDocument: (documentId: string) =>
      `/document/${documentId}/downloadfile`,
    getDocumentPreviewUrl: (documentId: string) =>
      `/document/${documentId}/sasurl`,
    getForms: (serviceId?: string) =>
      `/document/forms/service/${serviceId || 'null'}`,
    getFormById: (
      appointmentId: string | number | undefined,
      appointmentFormId: string,
    ) =>
      `/document/appointment/${appointmentId}/appointforms/${appointmentFormId}`,
    getFormFields: (organizationId: string) =>
      `/document/form/fields/${organizationId}`,
    getFormCustomFields: (fieldId: string) => `/crm/CustomList/id/${fieldId}`,
    addFormToAppointment: (appointmentId: string) =>
      `/document/appointment/${appointmentId}/form`,
    updateFormToAppointment: (appointmentId: string) =>
      `/document/appointment/${appointmentId}/form`,
    updateSignature: (id: string) => `/document/signature/${id}`,
    deleteSignature: (id: string) => `/document/signature/${id}`,
  },

  // Billing Service
  billing: {
    getPlaceOfService: '/crm/customList/palce-of-service',
    getServiceFacility: '/crm/ProviderIdentifier/service_facility',
    getRenderingProvider: '/crm/ProviderIdentifier/rendering_provider',
    getModifierCode: '/crm/customList/modifier-code',
    getAppointmentBilling: (appointmentId: string, organizationId: string) =>
      `/appointment/${appointmentId}/billing/organization/${organizationId}`,
    createAppointmentBilling: (appointmentId: string, organizationId: string) =>
      `/appointment/${appointmentId}/billing/organization/${organizationId}`,
    updateAppointmentBilling: (appointmentId: string, organizationId: string) =>
      `/appointment/${appointmentId}/billing/organization/${organizationId}`,
  },

  // Custom Fields Service
  customField: {
    getConfigs: 'document/customfield/configs',
    saveValues: 'document/customfield/values',
    getValues: 'document/customfield/values',
    updateValues: 'document/customfield/values',
  },

  // Staff & Client Service
  staff: {
    getStaff: (organizationId: string) =>
      `/crm/staff/organization/${organizationId}/Paging`,
    getAllStaff: (organizationId: string) =>
      `/crm/staff/organization/${organizationId}`,
    getClients: (organizationId: string) =>
      `/crm/client/organization/${organizationId}/Paging`,
    getServices: (organizationId: string) =>
      `/appointment/servicetype/organization/${organizationId}`,
    getStatusTypes: (organizationId: string) =>
      `/appointment/statustype/organization/${organizationId}`,
    getEarningCodes: (organizationId: string) =>
      `/crm/earningcode/organization/${organizationId}`,
    getClientAuthorizations: (organizationId: string) =>
      `/crm/client/organization/${organizationId}/authorizations`,
    getDefaultEarningCode: (organizationId: string) =>
      `/crm/DefaultEarningCode/organization/${organizationId}`,
  },

  // Permission Service
  permission: {
    getUserPermissions: '/crm/UserPermission',
  },
  auth: {
    getUserDetails: '/auth/userdetails',
    getUserPreference: '/crm/UserPreference',
  },

  // Settings Service
  settings: {
    getOrganizationSystemSettings: (organizationId: string) =>
      `/crm/setting/${organizationId}`,
    toggleView: '/auth/toggleview',
  },
} as const;
