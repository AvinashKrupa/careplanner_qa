import { ReactElement } from 'react';
import { Controller, useFormContext, FieldErrors } from 'react-hook-form';
import { OptimizedInput } from '../../../AppointmentComponents';

interface NotesFieldProps {
  label?: string;
  placeholder?: string;
  isCancelling?: boolean;
}

export const NotesField = ({
  label = 'Notes',
  placeholder = 'Write your notes...',
  isCancelling
}: NotesFieldProps): ReactElement => {
  const {
    control,
    formState: { errors },
  } = useFormContext();

  const formErrors = errors as FieldErrors<{
    appointmentInfo: {
      notes?: { message: string };
    };
  }>;

  return (
    <Controller
      name="appointmentInfo.notes"
      control={control}
      render={({ field }) => (
        <OptimizedInput
          label={label}
          id="notes"
          placeholder={placeholder}
          className="text-cpl-text-dark font-medium text-xs bg-cpl-input-bg border-cpl-input-bg"
          error={(formErrors?.appointmentInfo?.notes?.message || '') as string}
          type="textarea"
          required={isCancelling}
          {...field}
        />
      )}
    />
  );
};
