## API Endpoints Centralization - Implementation Summary

### Overview

Created a centralized API endpoints tracking system that allows you to easily monitor all API calls made from the frontend services.

### What Was Created

**New File:** [apiEndpoints.ts](apiEndpoints.ts)

- Centralized constants file containing all API endpoints
- Organized by service modules (appointment, verification, document, billing, custom fields, staff/client, permissions, settings)
- Each endpoint is defined as a function or string constant for reusability
- Provides complete visibility into all API routes used across the application

### Files Updated

1. **[appointmentService.ts](appointmentService.ts)** ✅
   - Imported `API_ENDPOINTS`
   - Updated 11 API calls to use centralized constants
   - Functions updated:
     - `fetchAppointmentsForDateRange()`
     - `addAppointment()`
     - `updateAppointment()`
     - `deleteAppointment()`
     - `cancelAppointment()`
     - `getAppointmentByID()`
     - `updateAppointmentVerification()`
     - `createAppointmentVerification()`
     - `getAppointmentVerification()`
     - `getUploadedDocument()`

2. **[billingService.ts](billingService.ts)** ✅
   - Imported `API_ENDPOINTS`
   - Updated 8 API calls to use centralized constants
   - Functions updated:
     - `getPlaceOfServiceList()`
     - `getServiceFacilityList()`
     - `getRenderingProviderList()`
     - `getModifierCodeList()`
     - `getAppointmentBilling()`
     - `saveAppointmentBilling()`
     - `updateAppointmentBilling()`

3. **[customFieldService.ts](customFieldService.ts)** ✅
   - Imported `API_ENDPOINTS`
   - Updated 5 API calls to use centralized constants
   - Functions updated:
     - `getCustomFieldConfigs()`
     - `saveAppointmentCustomFieldsApi()`
     - `getAppointmentCustomFieldValues()`
     - `updateAppointmentCustomFieldsApi()`

4. **[documentService.ts](documentService.ts)** ✅
   - Imported `API_ENDPOINTS`
   - Updated 14 API calls to use centralized constants
   - Functions updated:
     - `getDocuments()`
     - `getDocumentTypes()`
     - `deleteDocument()`
     - `deleteDocumentByEntity()`
     - `downloadDocument()`
     - `getFormsByAppointment()`
     - `getFormByIdAppointment()`
     - `getFormFieldsByFormId()`
     - `getFormCustomFieldsAppointment()`
     - `getDocumentPreviewUrl()`
     - `addFormToAppointment()`
     - `updateFormToAppointment()`

5. **[permissionService.ts](permissionService.ts)** ✅
   - Imported `API_ENDPOINTS`
   - Updated 1 API call to use centralized constants
   - Functions updated:
     - `fetchUserPermissions()`

6. **[settingService.ts](settingService.ts)** ✅
   - Imported `API_ENDPOINTS`
   - Updated 2 API calls to use centralized constants
   - Functions updated:
     - `getOrganizationSystemSettings()`
     - `toggleView() `

7. **[staffService.ts](staffService.ts)** ✅
   - Imported `API_ENDPOINTS`
   - Updated 7 API calls to use centralized constants
   - Functions updated:
     - `fetchStaff()`
     - `fetchClients()`
     - `fetchServices()`
     - `fetchStatusType()`
     - `getEarningCodeByStaffId()`
     - `fetchClientAuthorizationServices()`
     - `fetchClientsByService()`

### Benefits

✅ **Single Source of Truth**: All API endpoints are defined in one place  
✅ **Easy Tracking**: You can now easily count and audit all API calls from the frontend  
✅ **Reduced Duplication**: No more scattered hardcoded URLs  
✅ **Easier Maintenance**: Update API endpoints in one location, and it propagates across all services  
✅ **Better Code Quality**: Consistent API endpoint handling across the application  
✅ **TypeScript Safety**: Strong typing with `as const` ensures type safety

### Total API Endpoints Tracked

- **Appointment APIs**: 10 endpoints
- **Verification APIs**: 3 endpoints
- **Document APIs**: 12 endpoints
- **Billing APIs**: 7 endpoints
- **Custom Field APIs**: 3 endpoints
- **Staff/Client APIs**: 6 endpoints
- **Permission APIs**: 1 endpoint
- **Settings APIs**: 2 endpoints

**Total: 44+ unique API endpoints tracked**

### How to Use

Import and use the centralized endpoints in your services:

```typescript
import { API_ENDPOINTS } from './apiEndpoints';

// Use in your service functions
const response = await axiosInstance.get(
  API_ENDPOINTS.appointment.getAppointments(organizationId),
);
```

### Reporting & Analytics

You can now easily generate reports of:

- Total number of API endpoints being called
- API endpoints used by each service
- Deprecated/unused endpoints
- API coverage and usage patterns
