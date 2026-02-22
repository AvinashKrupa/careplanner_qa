import { usePermissions } from '../contextProvider/PermissionProvider';
import { CalendarAppointment } from '../eventTypes';

interface UseAppointmentPermissionOptions {
  userId: string | null;
  appointment?: CalendarAppointment;
  permissionForSelf: string;     // when userId === staffId
  permissionForOther: string;    // when userId !== staffId
  mode?: 'create' | 'edit';      // optional
}

export const useAppointmentPermission = ({
  userId,
  appointment,
  permissionForSelf,
  permissionForOther,
  mode,
}: UseAppointmentPermissionOptions) => {

  const { isFullAccess, isViewOnly } = usePermissions();

  const appointmentStaffId =
    Array.isArray(appointment?.staffs) && appointment.staffs.length > 0
      ? appointment.staffs[0].staffId
      : null;

  const activePermission =
    String(userId) === String(appointmentStaffId)
      ? permissionForSelf
      : permissionForOther;

  // Permission checks
  const canEdit = isFullAccess(activePermission);
  const canView = isViewOnly(activePermission);

  const isDisabled = !canEdit && canView;
  const shouldShow = canEdit || canView;

  // Used in AppointmentInfo
  const isReadOnly = canView && !canEdit && mode === 'edit';

  return {
    shouldShow,
    isDisabled,
    isReadOnly,
  };
};
