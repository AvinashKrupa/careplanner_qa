import { ReactElement, useContext, useEffect, useMemo, useRef } from 'react';
import { Controller, useFormContext, FieldErrors } from 'react-hook-form';
import { MultiSelectDropdown } from '@/components/ui/multi-select';
import {
  CRMContext,
  PAGE_SIZE,
} from '@/pages/Calendar/contextProvider/CrmProvider';
import { CalendarAppointment } from '@/pages/Calendar/eventTypes';
import { Staff } from '@/pages/Calendar/components/User/types';
import { Permissions } from '@/lib/permissions';
import { useLockedStaffSelection } from '@/hooks/useLockedStaffSelection';

interface StaffNameFieldProps {
  appointment?: CalendarAppointment;
  selectedStaffOptions: Staff[];
  setSelectedStaffOptions: (staffs: Staff[]) => void;
  debouncedStaffSearch: string;
  halfWidth?: boolean;
  showClientError?: boolean;
  required?: boolean;
  showErrorMessage?: boolean;
  mode?: 'create' | 'edit';
  disabled?: boolean;
  
}

export const StaffNameField = ({
  appointment,
  selectedStaffOptions,
  setSelectedStaffOptions,
  debouncedStaffSearch,
  halfWidth = false,
  showClientError = false,
  required,
  showErrorMessage = false,
  mode = 'create',
  disabled
}: StaffNameFieldProps): ReactElement => {
  const { staff, getStaffs, staffSearch, setStaffSearch } =
    useContext(CRMContext);
  const {
    control,
    getValues,
    setValue,
    formState: { errors },
  } = useFormContext();
  const { isLocked } = useLockedStaffSelection({
    permissionForSelf: Permissions.MY_SCHEDULE,
    permissionForOther: Permissions.OTHER_CREATE_SERVICE_APPOINTMENT,
    setSelectedStaffOptions,
  });
  const autoStaffSelectedRef = useRef(false);
  const formErrors = errors as FieldErrors<{
    appointmentInfo: {
      staffName?: { message: string };
      client?: { message: string };
    };
  }>;

  const staffOptions = useMemo(() => {
    const allStaff = [
      ...(Array.isArray(appointment?.staffs) ? appointment?.staffs : []),
      ...(Array.isArray(selectedStaffOptions) ? selectedStaffOptions : []),
      ...(Array.isArray(staff?.staffs) ? staff?.staffs : []),
    ].filter(Boolean);

    const uniqueStaff = Array.from(
      new Map(
        allStaff
          .filter((s) => s?.staffId != null && s?.staffName)
          .map((s) => [s.staffId, s]),
      ).values(),
    );

    return uniqueStaff.map((s) => ({
      value: s.staffId,
      label: s.staffName,
      alias: s.aliasName ?? s.staffName,
    }));
  }, [staff?.staffs, appointment?.staffs, selectedStaffOptions]);

  useEffect(() => {
    if (mode !== 'create') return;
    if (autoStaffSelectedRef.current) return;

    const loggedInStaffId = sessionStorage.getItem('userId');
    if (!loggedInStaffId) return;

    const currentStaff = getValues('appointmentInfo.staffName') || [];
    if (Array.isArray(currentStaff) && currentStaff.length > 0) {
      autoStaffSelectedRef.current = true;
      return;
    }

    const matchingStaff = staffOptions.find(
      (s) => String(s.value) === String(loggedInStaffId),
    );

    if (!matchingStaff) return;

    const formStaffValue = [
      {
        id: matchingStaff.value,
        staffName: matchingStaff.label,
        aliasName: matchingStaff.alias ?? matchingStaff.label,
      },
    ];

    setValue('appointmentInfo.staffName', formStaffValue, {
      shouldDirty: false,
      shouldValidate: false,
    });

    setSelectedStaffOptions([
      {
        staffId: matchingStaff.value,
        staffName: matchingStaff.label,
        aliasName: matchingStaff.alias ?? matchingStaff.label,
      },
    ]);

    autoStaffSelectedRef.current = true;
  }, [mode, staffOptions, getValues, setValue, setSelectedStaffOptions]);

  const errorMessage = showClientError
    ? formErrors?.appointmentInfo?.staffName ||
    formErrors?.appointmentInfo?.client ||
    ''
    : formErrors?.appointmentInfo?.staffName || '';

  return (
    <div className={halfWidth ? 'w-1/2' : 'w-full'}>
      <Controller
        name="appointmentInfo.staffName"
        control={control}
        render={({ field }) => (
          <MultiSelectDropdown
            label="Staff Name"
            addButtonLabel="+ Add"
            options={staffOptions}
            searchedValue={staffSearch}
            setSearchValue={setStaffSearch}
            value={(field.value || []).map((s) => s.id)}
            onChange={(ids: string[]) => {
              if (isLocked) return;
              const selectedStaff = staffOptions.filter((option) =>
                ids.includes(option.value),
              );
              field.onChange(
                selectedStaff.map((option) => ({
                  id: option.value,
                  staffName: option.label,
                  aliasName: option.alias ?? option.label,
                })),
              );
              setSelectedStaffOptions(
                selectedStaff.map((option) => ({
                  staffId: option.value,
                  staffName: option.label,
                  aliasName: option.alias ?? option.label,
                })),
              );
            }}
            error={errorMessage}
            hasMore={staff.hasMore}
            onLoadMore={() => {
              getStaffs({
                page: staff.pageNumber + 1,
                pageSize: PAGE_SIZE,
                append: true,
                search: debouncedStaffSearch,
              });
            }}
            loading={staff.isLoading}
            required={required}
            disabled={isLocked || disabled}
            showErrorMessage={showErrorMessage}
          />
        )}
      />
    </div>
  );
};
