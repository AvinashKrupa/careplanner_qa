import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { SingleLineTextFieldProps } from '@/pages/Calendar/components/AppointmentDialog/TabComponents/documents/documentForms/types';
import { ReactElement } from 'react';

const SingleLineTextField = ({
  id,
  label,
  type = 'text',
  error,
  required,
  className,
  showError = false,
  ...props
}: SingleLineTextFieldProps): ReactElement => {
  return (
    <div>
      <Label
        htmlFor={id}
        className="!font-medium text-xs !text-cpl-text-medium-dark"
      >
        {label}
        {required && <span className="text-cpl-error-secondary">*</span>}
      </Label>
      <Input
        id={id}
        type={type}
        className={cn(
          'bg-cpl-input-bg text-cpl-text-dark',
          type === 'number' ? 'appearance-none' : '',
          error
            ? 'border-cpl-error-secondary focus:ring-cpl-error-secondary'
            : 'border-cpl-input-bg',
          className,
        )}
        style={{
          appearance: 'none',
        }}
        {...(props as React.InputHTMLAttributes<HTMLInputElement>)}
      />
      {error && showError && (
        <p className="text-cpl-error-secondary text-xs mt-1">{error}</p>
      )}
    </div>
  );
};

export default SingleLineTextField;
