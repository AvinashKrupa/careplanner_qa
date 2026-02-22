import { memo } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import SignIcon from '@/icons/SignIcon';
import { CompleteAndSignedComponentProps } from '../../types';

const CompleteAndSignedComponent = memo(
  ({ namePrefix, errors }: CompleteAndSignedComponentProps) => {
    const { control, setValue, watch } = useFormContext();
    const details = watch(namePrefix || '');
    const isSigned = (details?.signature && details?.isCompleted) || false;

    return (
      <div className="flex justify-end items-center gap-1 text-cpl-text-medium-dark">
        <Label
          className="flex items-center gap-2 cursor-pointer text-xs font-normal"
          htmlFor={`${namePrefix}.isCompleted`}
        >
          <Controller
            control={control}
            name={`${namePrefix}.isCompleted`}
            render={({ field }) => (
              <Checkbox
                id={`${namePrefix}.isCompleted`}
                checked={field.value || false}
                onCheckedChange={(checked) => {
                  setValue(`${namePrefix}.isCompleted`, checked, {
                    shouldDirty: true,
                    shouldValidate: true,
                    shouldTouch: true,
                  });
                }}
                className={`rounded-[4px] ${errors?.type === 'warning' ? 'border-cpl-warning' : errors?.type === 'error' ? 'border-cpl-error-secondary' : 'border-cpl-secondary-light-grey'} hover:ring-cpl-text-medium-dark focus:ring-0 `}
              />
            )}
          />
          <span className="text-cpl-text-dark hover:!text-cpl-text-medium-dark">
            Complete
          </span>
        </Label>
        <SignIcon
          width={20}
          height={20}
          color={
            isSigned
              ? 'var(--color-cpl-success)'
              : 'var(--color-cpl-text-medium-dark)'
          }
          fillColor={isSigned ? 'var(--color-cpl-success)' : ''}
        />
      </div>
    );
  },
);

CompleteAndSignedComponent.displayName = 'CompleteAndSignedComponent';
export default CompleteAndSignedComponent;
