import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { CheckboxFieldProps } from '@/pages/Calendar/components/AppointmentDialog/TabComponents/documents/documentForms/types';
import { ReactElement } from 'react';

const CheckboxField = ({
  id,
  label,
  value,
  onChange,
  className,
  labelClassName,
  error,
  showError = false,
  ...props
}: CheckboxFieldProps): ReactElement => {
  return (
    <div>
      <Label
        className={`flex items-center gap-2 cursor-pointer !text-cpl-text-medium-dark font-medium text-xs ${labelClassName}`}
        htmlFor={id}
      >
        <Checkbox
          id={id}
          checked={value || false}
          onCheckedChange={(checked) => onChange(!!checked)}
          className={className}
          {...(props as React.ComponentPropsWithoutRef<'input'>)}
        />
        {label}
      </Label>
      {error && showError && (
        <p className="text-xs text-cpl-error-secondary mt-1">{error}</p>
      )}
    </div>
  );
};

export default CheckboxField;
