// Permissions.ts

/**
 * Enum representing all supported permissions (normalized keys) for Schedule module.
 */
export enum Permissions {
  SCHEDULE = 'menuitem-schedule',
  MY_SCHEDULE = 'schedule-my-schedule',
  CREATE_APPOINTMENT = 'schedule-create-appointment',
  CREATE_SERVICE_APPOINTMENT = 'schedule-create-service-appointment',
  CREATE_NON_SERVICE_APPOINTMENT = 'schedule-create-non-service-appointment',
  CREATE_BREAKTIME_APPOINTMENT = 'schedule-create-breaktime-appointment',
  CREATE_DRIVETIME_APPOINTMENT = 'schedule-create-drivetime-appointment',
  APPOINTMENT_INFO = 'schedule-appointment-info',
  APPOINTMENT_STATUS = 'schedule-cancel appointment',
  DELETE_APPOINTMENT = 'schedule-delete-appointment',
  SCHEDULE_APPOINTMENT_NOTES = 'schedule-appointment-notes',

  OTHER_SCHEDULE = 'schedule-other-schedule',
  OTHER_CREATE_APPOINTMENT = 'other-schedule-create-appointment',
  OTHER_CREATE_SERVICE_APPOINTMENT = 'other-schedule-create-service-appointment',
  OTHER_CREATE_NON_SERVICE_APPOINTMENT = 'other-schedule-create-non-service-appointment',
  OTHER_CREATE_BREAKTIME_APPOINTMENT = 'other-schedule-create-breaktime-appointment',
  OTHER_CREATE_DRIVETIME_APPOINTMENT = 'other-schedule-create-drivetime-appointment',
  OTHER_APPOINTMENT_INFO = 'other-schedule-appointment-info',
  OTHER_APPOINTMENT_STATUS = 'other schedule-cancel appointment',
  OTHER_DELETE_APPOINTMENT = 'other-schedule-delete-appointment',
  OTHER_SCHEDULE_APPOINTMENT_NOTES = 'other-schedule-appointment-notes',

  //Billing Permissions
  BILLING_FINANCIALS = 'general-billingfinancials',

  // Verification Permissions
  VERIFICATION = 'schedule-verification',
  OTHER_VERIFICATION = 'other-schedule-verification',

  // Documents Permissions
  DOCUMENTS = 'my-schedule-documents',
  OTHER_DOCUMENTS = 'other-schedule-documents',

  // Billing Permissions
  BILLING = 'schedule-billing',
  OTHER_BILLING = 'other-schedule-billing',

  // Earning Code Permissions
  EDIT_EARNING_CODE = 'schedule-earningcode',
  OTHER_EDIT_EARNING_CODE = 'other-schedule-earningcode',

  // Staff Verification Time Permissions
  EDIT_STAFF_VERIFICATION_TIME = 'schedule-edit-staff-verification-time',
  OTHER_EDIT_STAFF_VERIFICATION_TIME = 'other-schedule-edit-staff-verification-time',
}
