/* eslint-disable max-lines-per-function */
import { TimePicker } from '@/components/common/TimePicker';
import { Controller, FieldErrors, useFormContext } from 'react-hook-form';
import { OptimizedSelect } from '../../AppointmentComponents';
import {
  memo,
  ReactElement,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { ISelectOption } from '../../types';
import SignatureCanvas from 'react-signature-canvas';
import { ClockIcon, MapPinSimpleAreaIcon } from '@nds/icon-library';
import { format } from 'date-fns';
import { CRMContext } from '@/pages/Calendar/contextProvider/CrmProvider';
import { TabsContext } from '@/components/ui/tabs';
import {
  PermissionLevel,
  usePermissions,
} from '@/pages/Calendar/contextProvider/PermissionProvider';
import { Permissions } from '@/lib/permissions';

interface StaffVerificationComponentProps {
  staffId?: string;
  errors?: FieldErrors;
  namePrefix: string; // e.g. 'staffVerifications.0'
  earningCodes?: ISelectOption[];
  isReadOnly?: boolean;
  isEarningCodeReadOnly?: boolean;
  isTimeReadOnly?: boolean;
  mode?: 'create' | 'edit';
}

const StaffVerificationComponent = ({
  staffId,
  errors,
  namePrefix,
  earningCodes,
  mode,
}: StaffVerificationComponentProps): ReactElement => {
  const [geoError, setGeoError] = useState<string | null>(null);
  const { organizationConfiguration } = useContext(CRMContext);
  const context = useContext(TabsContext);
  const { activeTab } = context;

  // Get settings from organizationConfiguration
  const signatureRequirement =
    organizationConfiguration?.staffSignatureRequirement;
  const isVerificationTimeSyncEnabled =
    organizationConfiguration?.isVerificationTimeSyncEnabled ?? false;

  const staffSignPadRef = useRef<SignatureCanvas>(null);
  const isSignatureLoadedRef = useRef<boolean>(false);
  // const { syncErrorsToTab } = useAppointmentDialogError();
  const { getValues, watch, control, setValue, trigger } = useFormContext();

  const { resolveStaffPermission } = usePermissions();

  const loggedInUserId = sessionStorage.getItem('userId');

  const staffVerificationsData = getValues(`verification.staffVerifications`);

  const appointmentType = getValues('appointmentInfo.appointmentType');
  const existingSignature = getValues(`${namePrefix}.signature`);
  const existingLocation = getValues(`${namePrefix}.location`);
  const existingLocationDateTime = getValues(`${namePrefix}.locationDateTime`);
  const isCompleted = watch(`${namePrefix}.isCompleted`);

  // Memoized check for sync - checks both setting AND single staff
  const shouldSyncToAppointment = useMemo(() => {
    return (
      isVerificationTimeSyncEnabled &&
      Array.isArray(staffVerificationsData) &&
      staffVerificationsData.length === 1
    );
  }, [isVerificationTimeSyncEnabled, staffVerificationsData]);

  const signatureIsRequired = useMemo(() => {
    if (signatureRequirement === 'Not Required') {
      return false;
    }
    if (signatureRequirement === 'All Appointments' && isCompleted) return true;
    if (signatureRequirement === 'Service Appointments Only' && isCompleted) {
      return appointmentType?.toLowerCase() === 'service';
    }
    return false;
  }, [signatureRequirement, appointmentType, isCompleted]);

  const staffPermission = resolveStaffPermission({
    staffId: staffId,
    loggedInUserId,
    myPermission: Permissions.VERIFICATION,
    otherPermission: Permissions.OTHER_VERIFICATION,
  });

  const isReadOnly =
    mode === 'edit' && staffPermission === PermissionLevel.VIEW_ONLY;

  const staffPermissionEarningCode = resolveStaffPermission({
    staffId: staffId,
    loggedInUserId,
    myPermission: Permissions.EDIT_EARNING_CODE,
    otherPermission: Permissions.OTHER_EDIT_EARNING_CODE,
  });

  const isEarningCodeReadOnly =
    staffPermissionEarningCode === PermissionLevel.VIEW_ONLY ||
    staffPermissionEarningCode === PermissionLevel.NO_ACCESS;

  const staffPermissionTime = resolveStaffPermission({
    staffId: staffId,
    loggedInUserId,
    myPermission: Permissions.EDIT_STAFF_VERIFICATION_TIME,
    otherPermission: Permissions.OTHER_EDIT_STAFF_VERIFICATION_TIME,
  });
  const isTimeReadOnly =
    staffPermissionTime === PermissionLevel.VIEW_ONLY ||
    staffPermissionTime === PermissionLevel.NO_ACCESS;

  const hasNoAccess = staffPermission === PermissionLevel.NO_ACCESS;

  // Persist signature requirement flag to form so validation schema can use it
  useEffect(() => {
    setValue(`${namePrefix}.signatureIsRequired`, !!signatureIsRequired, {
      shouldDirty: false,
      shouldValidate: false,
    });
  }, [signatureIsRequired, namePrefix]);

  const handleSignatureEnd = (): void => {
    if (staffSignPadRef) {
      try {
        const dataUrl = staffSignPadRef.current
          ?.getCanvas()
          .toDataURL('image/svg+xml');
        setValue(`${namePrefix}.signature`, dataUrl, {
          shouldDirty: true,
          shouldValidate: true,
        });
        if (errors?.isCompleted?.message) {
          trigger(`${namePrefix}.isCompleted`);
        }
      } catch (e) {
        setValue(`${namePrefix}.signature`, undefined, {
          shouldDirty: true,
          shouldValidate: true,
        });
        console.log('Error capturing signature: ', e);
      }
      // Get geolocation and date/time
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude } = position.coords;

            setValue(`${namePrefix}.location.latitude`, latitude, {
              shouldDirty: true,
            });
            setValue(`${namePrefix}.location.longitude`, longitude, {
              shouldDirty: true,
            });
          },
          () => {
            setGeoError('Unable to retrieve location');
            setValue(`${namePrefix}.location.latitude`, undefined, {
              shouldDirty: true,
            });
            setValue(`${namePrefix}.location.longitude`, undefined, {
              shouldDirty: true,
            });
          },
          { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
        );
      } else {
        setValue(`${namePrefix}.location.latitude`, undefined, {
          shouldDirty: true,
        });
        setValue(`${namePrefix}.location.longitude`, undefined, {
          shouldDirty: true,
        });
        setGeoError('Geolocation not supported');
      }
      const now = new Date();
      setValue(`${namePrefix}.locationDateTime`, now.toISOString(), {
        shouldDirty: true,
        shouldValidate: false,
      });
    }
  };

  const handleClearSignature = (): void => {
    staffSignPadRef?.current?.clear();
    setGeoError(null);

    setValue(`${namePrefix}.signature`, undefined, {
      shouldDirty: true,
    });
    setValue(`${namePrefix}.location.latitude`, 0, {
      shouldDirty: true,
    });
    setValue(`${namePrefix}.location.longitude`, 0, {
      shouldDirty: true,
    });
    setValue(`${namePrefix}.locationDateTime`, undefined, {
      shouldDirty: true,
    });
    setGeoError(null);
  };

  // Load the existing signature when present and canvas is ready
  useEffect(() => {
    if (!existingSignature) {
      isSignatureLoadedRef.current = false;
      return;
    }

    let tries = 0;

    const tryLoadSignature = (): void => {
      if (staffSignPadRef.current && activeTab === 'verification') {
        try {
          setTimeout(() => {
            staffSignPadRef.current.fromDataURL(existingSignature);
          }, 30);

          isSignatureLoadedRef.current = true;
          return;
        } catch (error) {
          console.error('Failed to load signature:', error);
        }
      }

      // Retry until mounted (max 10 tries)
      if (tries < 10) {
        tries += 1;
        requestAnimationFrame(tryLoadSignature);
      }
    };

    requestAnimationFrame(tryLoadSignature);
  }, [existingSignature, activeTab]);

  if (hasNoAccess) {
    return null;
  }

  return (
    <div className="w-full">
      <div className="bg-cpl-service-bg w-full p-2">
        <div className="flex gap-1 items-end">
          <div className="flex gap-1 items-end">
            <Controller
              name={`${namePrefix}.startTime`}
              control={control}
              render={({ field }) => (
                <TimePicker
                  time={field.value}
                  isDisabled={isReadOnly || isTimeReadOnly}
                  setTime={(value) => {
                    field.onChange(value);
                    // Only sync if setting is enabled AND single staff
                    if (shouldSyncToAppointment) {
                      setValue('appointmentInfo.startTime', value, {
                        shouldDirty: true,
                        shouldValidate: true,
                      });
                    }
                  }}
                  label="From"
                  customClassNames={`!text-xs w-[88px] !px-[7.25px] !gap-1 border-cpl-secondary-light-grey rounded-[4px] ${
                    !field.value && errors?.startTime
                      ? 'border-cpl-error-secondary focus:ring-cpl-error-secondary'
                      : ''
                  }`}
                  required
                />
              )}
            />
            <div className="mb-2 pr-1">-</div>
            <Controller
              name={`${namePrefix}.endTime`}
              control={control}
              render={({ field }) => (
                <TimePicker
                  time={field.value}
                  isDisabled={isReadOnly || isTimeReadOnly}
                  setTime={(value) => {
                    field.onChange(value);
                    // Only sync if setting is enabled AND single staff
                    if (shouldSyncToAppointment) {
                      setValue('appointmentInfo.endTime', value, {
                        shouldDirty: true,
                        shouldValidate: true,
                      });
                    }
                  }}
                  label="End"
                  error={errors?.endTime}
                  customClassNames={`!text-xs w-[88px] !px-[7.25px] !gap-1 border-cpl-secondary-light-grey rounded-[4px] ${
                    !field.value && errors?.endTime
                      ? 'border-cpl-error-secondary focus:ring-cpl-error-secondary'
                      : ''
                  }`}
                  required
                />
              )}
            />
          </div>
          <div className="flex-1">
            <Controller
              name={`${namePrefix}.earningCode`}
              control={control}
              render={({ field }) => (
                <OptimizedSelect
                  label="Earning Code"
                  options={earningCodes || []}
                  classNames="w-full"
                  labelClassName="!mb-2"
                  required={true}
                  value={field.value}
                  disabled={isReadOnly || isEarningCodeReadOnly}
                  onChange={(value) => {
                    field.onChange(value);
                    if (errors?.isCompleted?.message) {
                      trigger(`${namePrefix}.isCompleted`);
                    }
                  }}
                  error={errors?.earningCode}
                />
              )}
            />
          </div>
        </div>
        <div className="mt-2">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-cpl-text-medium-dark font-medium text-xs">
              Signature
            </h3>
            <button
              className="text-cpl-text-medium-dark font-medium text-[10px] cursor-pointer"
              type="button"
              onClick={handleClearSignature}
            >
              Clear
            </button>
          </div>
          <div
            className={`h-[70px] bg-white border rounded-[4px] ${errors?.['signature']?.message ? 'border-cpl-error-secondary' : 'border-cpl-secondary-light-grey'}`}
          >
            {activeTab === 'verification' ? (
              <SignatureCanvas
                penColor="black"
                canvasProps={{
                  height: 70,
                  className: `w-full h-full rounded-[4px] ${isReadOnly ? 'opacity-50 pointer-events-none' : ''}`,
                }}
                ref={staffSignPadRef}
                onEnd={handleSignatureEnd}
                backgroundColor="#fff"
              />
            ) : null}
          </div>
          {existingSignature && (
            <div className="mt-2 flex flex-col gap-1">
              <div className="flex items-center gap-4 text-xs text-cpl-text-medium-dark">
                {!!existingLocation?.latitude &&
                  !!existingLocation.longitude && (
                    <span className="flex items-center gap-1 text-[10px] leading-0 text-cpl-text-dark font-medium">
                      <MapPinSimpleAreaIcon
                        width={12}
                        height={12}
                        color="var(--color-cpl-text-dark)"
                      />
                      {existingLocation.latitude?.toFixed(6)},{' '}
                      {existingLocation.longitude?.toFixed(6)}
                    </span>
                  )}
                {geoError && (
                  <span className="flex items-center gap-1 text-cpl-error-secondary">
                    <MapPinSimpleAreaIcon width={12} height={12} color="red" />
                    {geoError}
                  </span>
                )}
                {existingLocationDateTime && (
                  <span className="flex items-center gap-1 text-[10px] leading-0 text-cpl-text-dark font-medium">
                    <ClockIcon
                      width={12}
                      height={12}
                      color="var(--color-cpl-text-dark)"
                    />{' '}
                    {format(
                      new Date(existingLocationDateTime),
                      'MM/dd/yyyy hh:mma',
                    )}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default memo(StaffVerificationComponent);
