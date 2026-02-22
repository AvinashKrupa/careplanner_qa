import CheckboxGroupField from '@/components/renderer/FormRenderer/fields/CheckboxGroupField';
import DateField from '@/components/renderer/FormRenderer/fields/DateField';
import DescriptionField from '@/components/renderer/FormRenderer/fields/DescriptionField';
import MultipleChoiceField from '@/components/renderer/FormRenderer/fields/MultipleChoiceField';
import MultiSelectDropdownField from '@/components/renderer/FormRenderer/fields/MultiSelectDropdownField';
import ParagraphField from '@/components/renderer/FormRenderer/fields/ParagraphField';
import SignatureField from '@/components/renderer/FormRenderer/fields/SignatureField';
import SingleLineTextField from '@/components/renderer/FormRenderer/fields/SingleLineTextField';
import SingleSelectDropdownField from '@/components/renderer/FormRenderer/fields/SingleSelectDropdownField';
import ToggleField from '@/components/renderer/FormRenderer/fields/ToggleField';

export const fieldTypeMap = {
  checkbox: CheckboxGroupField, 
  checkboxes: CheckboxGroupField,
  date: DateField,
  description: DescriptionField,
  multiselectDropdown: MultiSelectDropdownField,
  multipleChoice: MultipleChoiceField,
  paragraph: ParagraphField,
  singleLineText: SingleLineTextField,
  singleSelectDropdown: SingleSelectDropdownField,
  toggle: ToggleField,
  signature: SignatureField,
};

export const CustomFieldMap = {
  checkbox: 'CB_FLDCTRL',        // Checkbox – List Associated → Boolean
  date: 'DTPK_FLDCTRL',          // Datepicker → Date  
  multipleChoice: 'RB_FLDCTRL',  // Radio Button – List Associated → Boolean
  multiselectDropdown: 'MSDD_FLDCTRL', // Multiselect – List Associated → String
  description: 'DSC_FLDCTRL',    // Description → String
  paragraph: 'TA_FLDCTRL',       // TextArea → String
  signature: 'SIGN_FLDCTRL',     // Signature → String
  singleLineText: 'TB_FLDCTRL',  // Textbox → String/Boolean/Number/Custom List
  singleSelectDropdown: 'DD_FLDCTRL', // Dropdown – List Associated → String
  toggle: 'SW_FLDCTRL',          // Toggle – List Associated → Boolean
} as Record<FieldsType, string>;



export type FieldsType = keyof typeof fieldTypeMap;
