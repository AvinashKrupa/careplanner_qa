import { useMemo } from 'react';
import {
  usePermissions,
  PermissionLevel,
} from '@/pages/Calendar/contextProvider/PermissionProvider';
import {
  TAB_PERMISSIONS,
  TabPermissionKey,
} from '../utils/tabPermissionConfig';

interface UseTabPermissionsProps {
  appointment?: { staffs?: Array<{ staffId: string }> };
  userId: string | null;
  mode?: 'create' | 'edit';

  /** Optional explicit permission keys */
  mySchedulePermissionKey?: string;
  otherSchedulePermissionKey?: string;

  /** Optional tab-based fallback */
  tab?: TabPermissionKey;
}

export const useTabPermissions = ({
  appointment,
  userId,
  mode = 'edit',
  mySchedulePermissionKey,
  otherSchedulePermissionKey,
  tab,
}: UseTabPermissionsProps): PermissionLevel => {
  const { resolveStaffPermission } = usePermissions();

  const appointmentStaffId =
    Array.isArray(appointment?.staffs) && appointment.staffs.length > 0
      ? appointment.staffs[0].staffId
      : null;

  const effectiveUserId = userId || sessionStorage.getItem('userId');

  return useMemo(() => {
    const resolvedMyPermission =
      mySchedulePermissionKey ??
      (tab ? TAB_PERMISSIONS[tab]?.myPermission : undefined);

    const resolvedOtherPermission =
      otherSchedulePermissionKey ??
      (tab ? TAB_PERMISSIONS[tab]?.otherPermission : undefined);

    // Safety fallback
    if (!resolvedMyPermission || !resolvedOtherPermission) {
      return PermissionLevel.NO_ACCESS;
    }

    const effectiveStaffId =
      mode === 'create' && !appointmentStaffId
        ? effectiveUserId
        : appointmentStaffId;

    return effectiveStaffId
      ? resolveStaffPermission({
          staffId: effectiveStaffId,
          loggedInUserId: effectiveUserId,
          myPermission: resolvedMyPermission,
          otherPermission: resolvedOtherPermission,
        })
      : PermissionLevel.NO_ACCESS;
  }, [
    appointmentStaffId,
    effectiveUserId,
    resolveStaffPermission,
    mySchedulePermissionKey,
    otherSchedulePermissionKey,
    tab,
    mode,
  ]);
};
