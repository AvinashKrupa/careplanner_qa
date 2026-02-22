import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { ParagraphFieldProps } from '@/pages/Calendar/components/AppointmentDialog/TabComponents/documents/documentForms/types';
import { ReactElement } from 'react';

const ParagraphField = ({
  id,
  label,
  required,
  error,
  className,
  value,
  onChange,
  onBlur,
  disabled,
  props,
  showError,
}: ParagraphFieldProps): ReactElement => {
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
        id={id}
        value={value ?? ''}
        onChange={onChange}
        onBlur={onBlur}
        disabled={disabled}
        className={cn(
          'bg-cpl-input-bg text-cpl-text-dark',
          error
            ? 'border-cpl-error-secondary focus:ring-cpl-error-secondary'
            : 'border-cpl-input-bg',
          className,
        )}
        {...(props as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
      />

      {error && showError && (
        <p className="text-xs text-cpl-error-secondary mt-1">{error}</p>
      )}
    </div>
  );
};

export default ParagraphField;
