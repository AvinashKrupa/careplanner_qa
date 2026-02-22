import { Permissions } from '@/lib/permissions';

export const TAB_PERMISSIONS = {
  verification: {
    myPermission: Permissions.VERIFICATION,
    otherPermission: Permissions.OTHER_VERIFICATION,
  },
  documents: {
    myPermission: Permissions.DOCUMENTS,
    otherPermission: Permissions.OTHER_DOCUMENTS,
  },
  billing: {
    myPermission: Permissions.BILLING,
    otherPermission: Permissions.OTHER_BILLING,
  },
  earningCode: {
    myPermission: Permissions.EDIT_EARNING_CODE,
    otherPermission: Permissions.OTHER_EDIT_EARNING_CODE,
  },
  staffVerificationTime: {
    myPermission: Permissions.EDIT_STAFF_VERIFICATION_TIME,
    otherPermission: Permissions.OTHER_EDIT_STAFF_VERIFICATION_TIME,
  },
};

export type TabPermissionKey = keyof typeof TAB_PERMISSIONS;
