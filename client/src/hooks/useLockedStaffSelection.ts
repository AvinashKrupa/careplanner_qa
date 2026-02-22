import { useEffect } from 'react';
import { useFormContext } from 'react-hook-form';
import { usePermissions } from '@/pages/Calendar/contextProvider/PermissionProvider';
import { Permissions } from '@/lib/permissions';
import { CRMContext } from '@/pages/Calendar/contextProvider/CrmProvider';
import { useContext } from 'react';

type UseLockedStaffSelectionOptions = {
  permissionForOther: Permissions;
  permissionForSelf?: Permissions;
  setSelectedStaffOptions: (
    staffs: {
      staffId: string;
      staffName: string;
      aliasName?: string;
    }[],
  ) => void;
};

export const useLockedStaffSelection = ({
  permissionForSelf,
  permissionForOther,
  setSelectedStaffOptions,
}: UseLockedStaffSelectionOptions): { isLocked: boolean } => {
  const { staff, getStaffs } = useContext(CRMContext);
  const { hasPermission } = usePermissions();
  const { setValue } = useFormContext();

  const userId = sessionStorage.getItem('userId') || '';

  const canViewMySchedule = hasPermission(permissionForSelf);
  const canViewOtherSchedule = hasPermission(permissionForOther);
  const onlyMySchedule = canViewMySchedule && !canViewOtherSchedule;

  // Load more staff when locked to self
  useEffect(() => {
    if (onlyMySchedule) {
      getStaffs({
        page: 1,
        pageSize: 300,
        append: false,
        search: '',
      });
    }
  }, [onlyMySchedule, getStaffs]);

  // Auto-select logged-in staff (or fallback "You")
  useEffect(() => {
    if (!onlyMySchedule) return;

    if (staff?.staffs?.length > 0) {
      const loggedUser = staff.staffs.find((s) => s.staffId === userId);

      if (loggedUser) {
        const formValue = [
          {
            id: loggedUser.staffId,
            staffName: loggedUser.staffName,
            aliasName: loggedUser.aliasName ?? loggedUser.staffName,
          },
        ];
        const selectedValue = [
          {
            staffId: loggedUser.staffId,
            staffName: loggedUser.staffName,
            aliasName: loggedUser.aliasName ?? loggedUser.staffName,
          },
        ];

        setValue('appointmentInfo.staffName', formValue);
        setSelectedStaffOptions(selectedValue);
      } else {
        const formValue = [
          {
            id: userId,
            staffName: 'You',
            aliasName: 'You',
          },
        ];
        const selectedValue = [
          {
            staffId: userId,
            staffName: 'You',
            aliasName: 'You',
          },
        ];

        setValue('appointmentInfo.staffName', formValue);
        setSelectedStaffOptions(selectedValue);
      }
    }
  }, [
    onlyMySchedule,
    staff?.staffs,
    userId,
    setValue,
    setSelectedStaffOptions,
  ]);

  // Expose final flags/helpers
  const isLocked = onlyMySchedule;

  return {
    isLocked,
  };
};
