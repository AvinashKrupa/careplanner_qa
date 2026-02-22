import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { DescriptionFieldProps } from '@/pages/Calendar/components/AppointmentDialog/TabComponents/documents/documentForms/types';
import { ReactElement } from 'react';

const DescriptionField = ({
  id,
  label,
  required,
  value,
  error,
  className,
  disabled,
  ...props
}: DescriptionFieldProps): ReactElement => {
  return (
    <div>
      <Label
        htmlFor={id}
        className="!font-medium text-xs !text-cpl-text-medium-dark"
      >
        {label}
        {required && <span className="text-cpl-error-secondary">*</span>}
      </Label>
      <Textarea
        value={value}
        id={id}
        disabled={disabled}
        className={cn(
          'bg-cpl-input-bg text-cpl-text-dark',
          error
            ? 'border-cpl-errortext-cpl-error-secondary focus:ring-cpl-errortext-cpl-error-secondary'
            : 'border-cpl-input-bg',
          className,
        )}
        {...(props as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
      />
    </div>
  );
};

export default DescriptionField;
