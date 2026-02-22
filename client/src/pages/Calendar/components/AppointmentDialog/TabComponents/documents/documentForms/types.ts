import { CalendarAppointment } from '@/pages/Calendar/eventTypes';
import { ISelectOption } from '../../../types';
import { CustomFieldConfig } from '../../customField/cutomFieldType';
import { FieldError } from '../../../Error/types/errors';

export interface DocumentForm {
  id: string;
  component: string;
  services: {
    id: string;
    name: string;
  }[];
  appointmentFormId: string;
  appointmentId: string;
  formId: string;
  formTitle: string;
  formDescription: string;
  status: 'Draft' | 'Deleted' | 'Submitted';
  createdOnUtc: string;
  updatedOnUtc: string;
  createdBy?: string;
  formFields?: DocumentFormField[];
}

export interface DocumentFormField {
  id: string;
  name: string;

  type: FieldsType; // ✅ real union

  value?: FormFieldValue; // ✅ REQUIRED (for preview & PDF)

  values?: {
    id: string;
    label: string;
    value: string;
  }[]; // ✅ optional

  settings?: {
    textFormat?: TextFormat;
    required?: boolean;
    alwaysSync?: boolean;
    customListId?: string;
    defaultValue?: {
      ColumnName: string;
    };
  };
}
export interface DocumentsFormContainerProps {
  appointment: CalendarAppointment;
  mode?: 'create' | 'edit' | 'view';
}

export interface DocumentFormListContainerProps {
  formsList: DocumentForm[];
  handleOnChangeForm: (formId: string) => void;
}
export interface DocumentFormFieldContainerProps {
  selectedForm?: DocumentForm | null;
  appointmentId?: string;
  onClose?: () => void;
}

export interface DateFieldProps {
  required: boolean;
  value: Date | undefined;
  label: string;
  error: string | undefined;
  onChange: (date: Date | undefined) => void;
  customClassNames?: string;
}

export interface CheckboxFieldProps {
  required: boolean;
  label: string;
  error: string | undefined;
  id: string;
  value: boolean;
  onChange: (value: boolean) => void;
  className?: string;
  labelClassName?: string;
  props?: React.ComponentPropsWithoutRef<'input'>;
  showError?: boolean;
}

export interface MultiSelectDropdownFieldProps {
  label: string;
  addButtonLabel: string;
  options: ISelectOption[];
  searchedValue: string;
  setSearchValue: (value: string) => void;
  value: string[];
  onChange: (value) => void;
  error: string | undefined;
  required?: boolean;
  disabled?: boolean;
  showError?: boolean;
}

export interface ParagraphFieldProps {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  className?: string;
  value?: string; // ✅ controlled value from RHF
  onChange?: (event: React.ChangeEvent<HTMLTextAreaElement>) => void; // ✅ handler
  onBlur?: React.FocusEventHandler<HTMLTextAreaElement>; // ✅ blur event
  disabled?: boolean;
  props?: React.ComponentPropsWithoutRef<'textarea'>;
  showError?: boolean;
}

export interface DescriptionFieldProps {
  id: string;
  label: string;
  required?: boolean;
  value?: string;
  error: string | undefined;
  className?: string;
  props?: React.ComponentPropsWithoutRef<'textarea'>;
  disabled?: boolean;
}

export interface FormRendererProps {
  fields: DocumentFormField[] | CustomFieldConfig[];
  onSubmit?: (data: Record<string, unknown>, formType?: string) => void;
  onCancel?: () => void;
  submitButtonLabel?: string;
  cancelButtonLabel?: string;
  mode?: 'create' | 'edit';
  disabled?: boolean;
  hideActions?: boolean;
  onSyncErrorsToContext?: (errors: unknown, submitCount: number) => void;
  setFormError?: (data: FieldError[]) => void;
}

export interface SingleSelectDropdownFieldProps {
  id: string;
  label: string;
  required?: boolean;
  error: string | undefined;
  textFormat: 'number' | 'text';
  classNames?: string;
  props?: React.ComponentPropsWithoutRef<'input'>;
  options?: ISelectOption[];
  value: string;
  onChange?: (value: string) => void;
  onClear?: () => void; // ✅ new: clear handler from parent
  disabled?: boolean;
  showClear?: boolean;
  showError?: boolean;
  placeholder?: string;
}

export interface SingleLineTextFieldProps {
  id: string;
  label: string;
  name: string;
  type: string;
  error: string;
  className?: string;
  required?: boolean;
  props?: React.ComponentPropsWithoutRef<'input'>;
  showError?: boolean;
}

export interface CheckboxGroupFieldProps {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  value?: string[];
  onChange?: (value: string[]) => void;
  field: {
    values?: { id: string; label: string; value: string }[];
  };
  className?: string;
  labelClassName?: string;
  disabled?: boolean;
  showError?: boolean;
}

export type FieldsType =
  | 'checkbox'
  | 'checkboxes'
  | 'date'
  | 'description'
  | 'multiselectDropdown'
  | 'multipleChoice'
  | 'paragraph'
  | 'singleLineText'
  | 'singleSelectDropdown'
  | 'toggle'
  | 'signature';

export type TextFormat = 'number' | 'email' | 'tel' | 'text' | undefined;

export interface MultipleChoiceFieldProps {
  field: DocumentFormField;
  value: string;
  onChange?: (value: string) => void;
  handleOnchange?: (value: string) => void;
  label?: string;
  required?: boolean;
  error?: string;
  disabled?: boolean;
  showError?: boolean;
}

export interface ToggleFieldProps {
  field: DocumentFormField;
  value: boolean | number;
  onChange?: (value: boolean | number) => void;
  handleOnchange?: (value: boolean | number) => void;
  label?: string;
  required?: boolean;
  error?: string;
  disabled?: boolean;
  options?: Array<{
    value: string;
    label: string;
  }>;
  showError?: boolean;
}

export interface FormSubmissionPayload {
  tenantId: string;
  status: 'Draft' | 'Submitted' | 'Completed' | string;
  data: FormSubmissionData[];
}

export interface FormSubmissionData {
  formId: string;
  appointmentId: string | null;
  formField: FormFieldSubmission[];
}

export type FormFieldValue =
  | string
  | string[]
  | null
  | DropdownOption
  | DropdownOption[];

export interface FormFieldSubmission {
  fieldId: string;
  fieldType: FieldsType;
  customListId: string | null;
  value: FormFieldValue;
}

export interface DropdownOption {
  id: string;
  label: string;
}
