import { Controller, FieldErrors, useFormContext } from 'react-hook-form';
import { OptimizedSelect } from './AppointmentComponents';
import { FormEvent, useCallback, useContext, useEffect, useMemo } from 'react';
import { CRMContext } from '../../contextProvider/CrmProvider';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { isAnyFieldDirty } from './fieldConfig';

import { Delete02Icon } from '@nds/icon-library';
import { StatusSuccessSvgrepoCom1Icon } from '@nds/icon-library';
import CancelCalenarIcon from '@/icons/CancelCalendarIcon';
import { ReactElement } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Permissions } from '@/lib/permissions';
import { CalendarAppointment } from '@/pages/Calendar/eventTypes';
import { useAppointmentPermission } from '@/pages/Calendar/hooks/useAppointmentPermissions';
import { usePermissions } from '../../contextProvider/PermissionProvider';
import { AppointmentsContext } from '../../contextProvider/AppointmentContextProvider';
import { PermissionLevel } from '../../contextProvider/PermissionProvider';

interface AppointmentActionsColumnProps {
  mode: 'create' | 'edit';
  onHandleDelete: () => void;
  onHandleCancel?: () => void;
  appointment?: CalendarAppointment;
  isCancelling?: boolean;
  setIsCancelling?: (value?: boolean) => void;
  handleStatusEntry?: (statusEntry: string) => void;
  customSubmit?: (e: FormEvent<Element>) => Promise<void>;
}

const AppointmentActionsColumn = ({
  mode,
  onHandleDelete,
  onHandleCancel,
  appointment,
  isCancelling,
  setIsCancelling,
  handleStatusEntry,
  customSubmit,
}: AppointmentActionsColumnProps): ReactElement => {
  const { statusType } = useContext(CRMContext);
  const { loading } = useContext(AppointmentsContext);

  const {
    control,
    formState: { errors, dirtyFields },
    setValue,
    getValues,
    trigger,
  } = useFormContext();

  const { appointmentInfo } = getValues();

  const currentStatus = getValues('appointmentInfo.status');

  const formErrors = errors as FieldErrors<{
    appointmentInfo: {
      status?: { message: string };
    };
  }>;

  const userId = sessionStorage.getItem('userId');
  const { shouldShow: shouldShowStatus, isDisabled: isStatusDisabled } =
    useAppointmentPermission({
      userId,
      appointment:
        mode === 'edit'
          ? appointment
          : {
              ...appointmentInfo,
              staffs: appointmentInfo?.staffName?.length
                ? appointmentInfo?.staffName?.map((staff) => {
                    return {
                      staffId: staff.id,
                      staffName: staff.staffName,
                    };
                  })
                : null,
            },
      permissionForSelf: Permissions.APPOINTMENT_STATUS,
      permissionForOther: Permissions.OTHER_APPOINTMENT_STATUS,
    });

  const statusOptions = useMemo(
    () =>
      statusType
        .filter((status) => (isCancelling ? status.cancellation : true))
        .map((status) => ({
          value: status.statusId,
          label: status.statusName,
        })),
    [statusType, isCancelling],
  );

  const hasChanges = useCallback(() => {
    if (mode !== 'edit') return true; // Always enabled in create mode
    const isAppointmentInfoDirty = isAnyFieldDirty(dirtyFields.appointmentInfo);
    const isVerificationDirty = isAnyFieldDirty(dirtyFields.verification);
    const isCustomFieldsDirty = isAnyFieldDirty(dirtyFields.customFields);
    const billingDirty = isAnyFieldDirty(dirtyFields.billing);

    return (
      isAppointmentInfoDirty ||
      isVerificationDirty ||
      isCustomFieldsDirty ||
      billingDirty
    );
  }, [dirtyFields, mode]);

  const { isFullAccess, isViewOnly, isNoAccess } = usePermissions();

  const deletePermissionLevel = useMemo(() => {
    if (!appointment) return PermissionLevel.NO_ACCESS;

    const userId = sessionStorage.getItem('userId') || '';
    const isOwnAppointment = appointment.staffs?.includes(userId);

    const permissionKey = isOwnAppointment
      ? Permissions.DELETE_APPOINTMENT
      : Permissions.OTHER_DELETE_APPOINTMENT;

    if (isNoAccess(permissionKey)) return PermissionLevel.NO_ACCESS;
    if (isFullAccess(permissionKey)) return PermissionLevel.FULL_ACCESS;
    if (isViewOnly(permissionKey)) return PermissionLevel.VIEW_ONLY;

    return PermissionLevel.NO_ACCESS;
  }, [appointment, isNoAccess, isFullAccess, isViewOnly]);

  useEffect(() => {
    if (statusOptions.length > 0 && !isCancelling) {
      const defaultActiveStatus = statusOptions.find(
        (status) => status.label.toLowerCase() === 'active',
      );
      if (!currentStatus?.length) {
        if (defaultActiveStatus) {
          setValue('appointmentInfo.status', defaultActiveStatus.value);
        } else {
          setValue('appointmentInfo.status', statusOptions[0].value);
        }
      }
    }
  }, [statusOptions, currentStatus]);

  return (
    <div className="w-full shadow-[1px_1px_10px_0px_#0000001F] rounded-[4px] bg-white h-fit">
      {shouldShowStatus && (
        <div className="px-2 pt-4 pb-3">
          <Controller
            name="appointmentInfo.status"
            control={control}
            render={({ field }) => (
              <>
                <Label className="flex items-center gap-1 mb-2">
                  <StatusSuccessSvgrepoCom1Icon
                    color="var(--color-cpl-text-dark)"
                    width={15}
                    height={15}
                  />
                  <span className="text-xs text-cpl-text-dark font-medium ">
                    Status
                  </span>
                </Label>
                <OptimizedSelect
                  label=""
                  options={statusOptions}
                  value={field.value}
                  onChange={(value) => {
                    field.onChange(value);
                    handleStatusEntry(value);
                  }}
                  error={formErrors?.appointmentInfo?.status?.message as string}
                  classNames={
                    isStatusDisabled
                      ? 'bg-slate-200 border-2 border-[#DADADA]'
                      : 'border border-cpl-primary-blue focus:border-cpl-primary-blue active:border-cpl-primary-blue'
                  }
                  placeholder="Choose any status"
                  disabled={isStatusDisabled}
                  showError={true}
                />
              </>
            )}
          />
        </div>
      )}
      <div className="px-2 py-3 border-t border-cpl-secondary-light-grey">
        {isCancelling ? (
          <div className="flex flex-col gap-2">
            <Button
              type="button"
              className="px-12 py-5 w-full rounded-[4px]"
              onClick={async () => {
                const isValid = await trigger([
                  'appointmentInfo.notes',
                  'appointmentInfo.status',
                ]);

                if (!isValid) return;

                onHandleCancel?.();
              }}
              disabled={appointment?.isCancel}
            >
              Cancel Appointment
            </Button>
            {deletePermissionLevel === PermissionLevel.FULL_ACCESS && (
              <button
                type="button"
                className="cursor-pointer flex items-center gap-1 text-cpl-error-secondary font-medium text-xs w-full justify-center p-3"
                onClick={onHandleDelete}
              >
                <Delete02Icon
                  height={16}
                  width={16}
                  color="var(--color-cpl-error)"
                />
                Delete Appointment
              </button>
            )}
          </div>
        ) : (
          <>
            <Button
              type="button"
              onClick={customSubmit}
              className={`px-12 py-5 w-full rounded-[4px] ${loading || (mode === 'edit' && !hasChanges()) ? 'opacity-50 cursor-not-allowed' : ''}`}
              disabled={loading || (mode === 'edit' && !hasChanges())}
            >
              {mode === 'create' ? 'Create Appointment' : 'Save Changes'}
            </Button>

            <div className={`flex items-center justify-center pt-2 w-full `}>
              {mode === 'edit' ? (
                <div className="w-full flex justify-between items-center my-2">
                  <button
                    className="cursor-pointer flex items-center gap-1 text-cpl-primary-greyish-blue font-medium text-xs"
                    type="button"
                    onClick={() => {
                      setIsCancelling(true);
                      setValue('appointmentInfo.status', null, {
                        shouldDirty: true,
                      });
                    }}
                    disabled={appointment?.isCancel}
                  >
                    <CancelCalenarIcon height={16} width={16} />
                    Cancel
                  </button>
                  {deletePermissionLevel === PermissionLevel.FULL_ACCESS && (
                    <button
                      type="button"
                      className="cursor-pointer flex items-center gap-1 text-cpl-error-secondary font-medium text-xs"
                      onClick={onHandleDelete}
                    >
                      <Delete02Icon
                        height={16}
                        width={16}
                        color="var(--color-cpl-error)"
                      />
                      Delete
                    </button>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="create-another"
                    className="flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Checkbox id="create-another" />
                    <div className="text-cpl-text-dark font-normal text-xs">
                      Create Another
                    </div>
                  </label>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AppointmentActionsColumn;
