import { ReactElement, useContext, useMemo } from 'react';
import { Controller, useFormContext, FieldErrors } from 'react-hook-form';
import DatePicker from '@/components/common/DatePicker';
import { TimePicker } from '@/components/common/TimePicker';
import { CRMContext } from '@/pages/Calendar/contextProvider/CrmProvider';

interface DateTimeFieldsProps {
  onDateChange?: (date: Date) => void;
  mode?: 'create' | 'edit';
  isRepeat?: boolean;
  enableVerificationSync?: boolean; // New prop to control verification sync
}

export const DateTimeFields = ({
  onDateChange,
  enableVerificationSync = false, // Default false for Break-time
  mode = 'create',
  isRepeat = false,
}: DateTimeFieldsProps): ReactElement => {
  const {
    control,
    formState: { errors },
    setValue,
    watch,
  } = useFormContext();

  // Get sync setting from organizationConfiguration
  const { organizationConfiguration } = useContext(CRMContext);
  const isVerificationTimeSyncEnabled =
    organizationConfiguration?.isVerificationTimeSyncEnabled ?? false;

  const formErrors = errors as FieldErrors<{
    appointmentInfo: {
      startDate?: { message: string };
      startTime?: { message: string };
      endTime?: { message: string };
    };
  }>;

  // Only watch staffVerifications if sync is enabled
  const staffVerificationsData = enableVerificationSync
    ? watch('verification.staffVerifications')
    : null;

  // Combined check: prop enabled AND API setting enabled AND single staff
  const shouldSyncToVerification = useMemo(() => {
    return (
      enableVerificationSync &&
      isVerificationTimeSyncEnabled &&
      Array.isArray(staffVerificationsData) &&
      staffVerificationsData.length === 1
    );
  }, [
    enableVerificationSync,
    isVerificationTimeSyncEnabled,
    staffVerificationsData,
  ]);

  const handleStartTimeChange = (
    value: string,
    fieldOnChange: (value: string) => void,
  ): void => {
    fieldOnChange(value);

    // Sync with verification only if all conditions are met
    if (shouldSyncToVerification) {
      setValue('verification.staffVerifications.0.startTime', value, {
        shouldDirty: true,
        shouldValidate: true,
      });
    }
  };

  const handleEndTimeChange = (
    value: string,
    fieldOnChange: (value: string) => void,
  ): void => {
    fieldOnChange(value);

    // Sync with verification only if all conditions are met
    if (shouldSyncToVerification) {
      setValue('verification.staffVerifications.0.endTime', value, {
        shouldDirty: true,
        shouldValidate: true,
      });
    }
  };

  return (
    <>
      <Controller
        name="appointmentInfo.startDate"
        control={control}
        render={({ field }) => (
          <DatePicker
            date={field.value}
            setDate={(value) => {
              field.onChange(value);
              onDateChange?.(value);
            }}
            disabled={isRepeat && mode === 'edit'}
            label="Date"
            required
            customClassNames={`text-cpl-text-dark hover:text-cpl-text-dark font-medium max-w-[218px] rounded-[4px] bg-cpl-input-bg hover:bg-cpl-input-bg ${formErrors?.appointmentInfo?.startDate?.message ? 'border-cpl-error-secondary' : 'border-cpl-input-bg'}`}
            error={
              (formErrors?.appointmentInfo?.startDate?.message || '') as string
            }
          />
        )}
      />
      <Controller
        name="appointmentInfo.startTime"
        control={control}
        render={({ field }) => (
          <TimePicker
            time={field.value}
            setTime={(value) => handleStartTimeChange(value, field.onChange)}
            label="Start"
            error={formErrors?.appointmentInfo?.startTime?.message as string}
            customClassNames={`gap-5 rounded-[4px] bg-cpl-input-bg hover:bg-cpl-input-bg ${formErrors?.appointmentInfo?.startTime?.message ? 'border-cpl-error-secondary' : 'border-cpl-input-bg'}`}
            required
          />
        )}
      />
      <div className="mb-2 pr-1">-</div>
      <Controller
        name="appointmentInfo.endTime"
        control={control}
        render={({ field }) => (
          <TimePicker
            time={field.value}
            setTime={(value) => handleEndTimeChange(value, field.onChange)}
            label="End"
            error={
              (formErrors?.appointmentInfo?.endTime?.message || '') as string
            }
            customClassNames={`gap-5 bg-cpl-input-bg hover:bg-cpl-input-bg rounded-[4px] ${formErrors?.appointmentInfo?.endTime?.message ? 'border-cpl-error-secondary' : 'border-cpl-input-bg'}`}
            required
          />
        )}
      />
    </>
  );
};
