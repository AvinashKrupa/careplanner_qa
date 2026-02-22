import { TABNAME } from './types';

type RuleMapping = {
  tab: TABNAME;
  fields?: string[];
};

export const ruleRegistry: Record<string, RuleMapping> = {
  // 1. Repeat Pattern Creation – AppointmentInfo
  RepeatPatternCreationRule: {
    tab: 'appointmentInfo',
    fields: ['recurrenceEndDate', 'startDate'],
  },

  // 2. Appointment Complete – Verification Tab
  AppointmentCompleteRule: {
    tab: 'verification',
    fields: ['endTime'],
  },

  // 3. Duplicate Appointment – AppointmentInfo
  DuplicateAppointmentRule: {
    tab: 'appointmentInfo',
    fields: ['staffName', 'client', 'endTime', 'startTime', 'service'],
  },

  // 4. Staff Overlapping Appointments – AppointmentInfo
  StaffOverlappingAppointmentsRule: {
    tab: 'appointmentInfo',
    fields: ['staffName'],
  },

  // 6. Service Provider on Create/Edit – AppointmentInfo
  ServiceProviderOnCreateEditRule: {
    tab: 'appointmentInfo',
    fields: ['staffName'],
  },

  // 7. Service Provider on Complete – AppointmentInfo
  ServiceProviderOnCompleteVerificationRule: {
    tab: 'appointmentInfo',
    fields: ['staffName'],
  },

  // 8. Staff Qualification Required - Verification Tab
  // 9. Staff Qualification Completed – Verification Tab
  StaffQualificationRequiredRule: {
    tab: 'appointmentInfo',
    fields: ['staffName', 'service'],
  },

  // 10. Staff PayRate Validation – Billing Tab
  StaffPayRateRule: {
    tab: 'appointmentInfo',
    fields: ['staffName'],
  },

  // 11. Is Earning Code Active – Verification Tab
  StaffEarningCodeActiveRule: {
    tab: 'verification',
    fields: ['staffVerifications.0.earningCode'],
  },

  EarningCodeActiveRule: {
    tab: 'verification',
    fields: ['staffVerifications.0.earningCode'],
  },

  // 12. Billing Minutes Staff Range – Billing Tab
  BillingMinutesStaffRangeRule: {
    tab: 'billing',
    fields: ['clients.0.billingMinutes'],
  },

  //13. Staff Unavailable - appointmentInfo
  StaffUnavailableRule: {
    tab: 'appointmentInfo',
    fields: ['staffName'],
  },

  // 14. Drive time Locations - AppointmentInfo
  DriveTimeLocationsRule: {
    tab: 'appointmentInfo',
    fields: ['startingPoint', 'destination'],
  },

  // 15. Allow To Complete Appointment Based On Appointment Status - verification
  AllowToCompleteAppointmentRule: {
    tab: 'verification',
    fields: ['isCompleted'],
  },

  // 16. Is Client Inactive On Create/Edit – Appointment Info
  // 17. Is Client Inactive On Complete – Verification Tab
  ClientInactiveRule: {
    tab: 'appointmentInfo',
    fields: ['client'],
  },

  // 18. Client Overlapping Appointments – AppointmentInfo
  ClientOverlappingAppointmentsRule: {
    tab: 'appointmentInfo',
    fields: ['client'],
  },

  // 20. Client Authorization - appointmentInfo
  ServiceAuthorizationWindowRule: {
    tab: 'appointmentInfo',
    fields: ['clientAuthorizationIds', 'service'],
  },

  // 21. Service Status Inactive On Create/Edit – Appointment Info
  ServiceStatusInactiveOnCreateEditRule: {
    tab: 'appointmentInfo',
    fields: ['service'],
  },

  // 22. Service Status On Complete – Verification
  ServiceStatusInactiveOnCompleteVerificationRule: {
    tab: 'verification',
    fields: ['endTime'],
  },

  // 23. Per FLAT On Create/Edit – Appointment Info
  'OneBillableAppointmentPerFlatRule-AppointmentInfo': {
    tab: 'appointmentInfo',
    fields: [
      'service',
      'staffName',
      'client',
      'clientAuthorizationIds',
      'startDateTime',
      'endDateTime',
    ],
  },

  // 24. Per FLAT On Complete – Verification Tab
  'OneBillableAppointmentPerFlatRule-Verification': {
    tab: 'verification',
    fields: ['isCompleted'],
  },

  // 25. Per DAY On Create/Edit – Appointment Info
  'OneBillableAppointmentPerDayRule-AppointmentInfo': {
    tab: 'appointmentInfo',
    fields: [
      'service',
      'staffName',
      'client',
      'clientAuthorizationIds',
      'startDateTime',
      'endDateTime',
    ],
  },

  // 26. Per DAY On Complete – Verification Tab
  OneBillableAppointmentPerDayRule: {
    tab: 'verification',
    fields: ['isCompleted'], // verification sample uses metadata.fieldNames ["IsCompleted"].[file:63]
  },

  // 26. Client Authorization Exceeding Daily Limit – Verification Tab
  'OneBillableAppointmentPerDayRule-Verification': {
    tab: 'verification',
    fields: ['isCompleted'],
  },

  // 29. Session Note or Attachment Required - Verification Tab
  SessionNoteOrAttachmentRequiredRule: {
    tab: 'verification',
    fields: ['notes', 'attachments'],
  },

  // 30. Staff Appointment Duration - Verification Tab
  StaffAppointmentDurationRule: {
    tab: 'verification',
    fields: ['staffVerifications.0.endTime', 'staffVerifications.0.startTime'],
  },

  // 31. Staff Verification Start/End Time – Verification Tab
  StaffVerificationStartEndTimeRule: {
    tab: 'verification',
    fields: ['staffVerifications.0.endTime', 'staffVerifications.0.startTime'],
  },
  // 33. Appointment out of Authorization Date Range (Create/Edit) - Appointment Info
  AuthorizationDateRangeOnCreateEditRule: {
    tab: 'appointmentInfo',
    fields: ['clientAuthorizationIds', 'startDateTime', 'endDateTime'],
  },

  // 34. Appointment out of Authorization Date Range (Complete) - Verification Tab
  AuthorizationDateRangeOnCompleteVerificationRule: {
    tab: 'verification',
    fields: ['isCompleted'],
  },

  // 35. Client Authorization Limit Exceeded on Appointment - Appointment Info / Verification Tab
  ClientAuthorizationLimitExceededRule: {
    tab: 'appointmentInfo',
    fields: [
      'clientAuthorizationIds',
      'client',
      'service',
      'startDateTime',
      'endDateTime',
    ],
  },

  // 36. Billing Rules for payroll processed payers - Verification Tab
  ConcurrentBillingRule: {
    tab: 'billing',
    fields: ['clients.0.billingCode', 'clients.0.modifiers'],
  },
  // 37. Payer Service MUEs Exceeding Authorization Warning/Stop Rule – Appointment Info (Create/Edit)
  'PayerServiceMUEsRule-AppointmentInfo': {
    tab: 'appointmentInfo',
    fields: ['service', 'client', 'clientAuthorizationIds'],
  },

  // 38. Billing Minutes Range – Billing Tab
  // 39. Billing Minutes and Staff Range - Billing Tab
  BillingMinutesRangeRule: {
    tab: 'billing',
    fields: ['clients.0.billingMinutes'],
  },

  // 40. Modifier Validation Appointments – Billing Tab
  ModifierValidationRule: {
    tab: 'billing',
    fields: ['clients.0.modifiers', 'clients.0.billingCode'],
  },

  // 41. Client Appointment Billing Minutes – Billing Tab
  ClientAppointmentBillingMinutesRule: {
    tab: 'billing',
    fields: ['clients.0.billingCode'],
  },

  // 42. ScheduleExceedingMinutes – Billing Tab
  'ClientAuthConfigLimitRule-Billing': {
    tab: 'billing',
    fields: ['clients.0.billingMinutes'],
  },

  // 42. ScheduleExceedingMinutes - Billing Tab
  ClientAuthConfigLimitRule: {
    tab: 'billing',
    fields: ['clients.0.billingMinutes', 'clients.0.units'],
  },

  // 43. Exceeding Billing Authorization Duration – Verification Tab
  'ClientAuthConfigLimitRule-Verification': {
    tab: 'verification',
    fields: ['isCompleted'],
  },

  // 45. Non Service Appointment Permission - Appointment Info
  NonServiceAppointmentPermissionRule: {
    tab: 'appointmentInfo',
    fields: ['staffName'],
  },
  // 46. Client Signature Required – Verification, 46. Client Signature Required to Complete Appointment
  ClientSignatureRequiredRule: {
    tab: 'verification',
    fields: ['clientVerifications.0.signature'],
  },
  // 47. Staff Not On Caseload – Appointment Info
  StaffNotOnCaseloadRule: {
    tab: 'appointmentInfo',
    fields: ['staffName', 'client'],
  },
  // 48. Client Overlapping Appointments – AppointmentInfo
  ClientOverlappingAppointments: {
    tab: 'appointmentInfo',
    fields: ['client'],
  },
  // 49. Staff Inactive On Create/Edit – Appointment Info
  StaffInactiveOnCreateEditRule: {
    tab: 'appointmentInfo',
    fields: ['staffName'],
  },
  // 50. Staff Inactive On Complete – Verification Tab
  'PayerServiceMUEsRule-Verification': {
    tab: 'verification',
    fields: ['service', 'client', 'staffVerifications.0.startDate'],
  },
  // 51. Client Authorization Units Alltype - Appointment Info Tab
  'ClientAuthorizationUnitsAlltype-AppointmentInfo': {
    tab: 'appointmentInfo',
    fields: ['client', 'clientAuthorizationIds'],
  },
  // 52. Client Authorization Units - Verification Tab
  'ClientAuthorizationUnits-Verification': {
    tab: 'verification',
    fields: ['isCompleted'],
  },
  // 53. Client Authorization Units - Appointment Info Tab
  'ClentAuthorizationUnits-AppointmentInfo': {
    tab: 'appointmentInfo',
    fields: ['client', 'service', 'clientAuthorizationIds'],
  },
  // 54. Client Authorization Units Alltype - Verification Tab
  'ClientAuthorizationUnitsAlltype-Verification': {
    tab: 'verification',
    fields: ['isCompleted'],
  },
  // 49. NPI: Staff is missing NPI or Medicaid ID required by Medicaid payer - AppointmentInfo
  NoStaffNpiWithMedicaidPayerRule: {
    tab: 'appointmentInfo',
    fields: ['staffName', 'clientAuthorizationIds'],
  },
};
