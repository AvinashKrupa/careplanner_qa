import DatePicker from '@/components/common/DatePicker';
import { DateFieldProps } from '@/pages/Calendar/components/AppointmentDialog/TabComponents/documents/documentForms/types';
import { ReactElement } from 'react';

const DateField = ({
  required,
  value = undefined,
  label,
  error,
  onChange,
  ...props
}: DateFieldProps): ReactElement => {
  return (
    <DatePicker
      date={value}
      setDate={(value) => {
        onChange(value);
      }}
      label={label}
      required={required}
      customClassNames={`text-cpl-text-dark hover:text-cpl-text-dark font-medium rounded-[4px] bg-cpl-input-bg hover:bg-cpl-input-bg ${error ? 'border-cpl-error-secondary' : 'border-cpl-input-bg'}`}
      error={(error || '') as string}
      {...props}
    />
  );
};

export default DateField;
