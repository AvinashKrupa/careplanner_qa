export type CustomFieldsState = Record<string, ApiCustomFieldValue>;

export type ApiCustomFieldValue =
  | string
  | {
      valueListItemId: string;
      label: string;
    }
  | {
      valueListItemId: string;
      label: string;
    }[];

export interface SaveCustomFieldsRequest {
  tenantId: string;
  data: Array<{
    moduleName: string;
    appointmentId: string;
    customField: Array<{
      customFieldId: string;
      fieldType: string;
      customListId: string | null;
      value: ApiCustomFieldValue;
    }>;
  }>;
}

export interface SaveCustomFieldsRequest {
  tenantId: string;
  data: Array<{
    moduleName: 'Appointment';
    appointmentId: string;
    customField: Array<{
      customFieldId: string;
      fieldType: string;
      customListId: string | null;
      value: ApiCustomFieldValue;
    }>;
  }>;
}

export interface CustomFieldSettings {
  required: boolean;
  customListId: string | null;
  textFormat: string | null;
  alwaysSync: boolean;
  defaultValue: string | null;
  showClear?: boolean;
}

export interface CustomFieldConfig {
  customFieldId?: string;
  id: string;
  name: string;
  type:
    | 'toggle'
    | 'singleSelectDropdown'
    | 'singleLineText'
    | 'paragraph'
    | 'multipleChoice'
    | 'multiselectDropdown'
    | 'description'
    | 'date'
    | 'checkbox'
    | 'checkboxes'
    | 'signature';
  settings: CustomFieldSettings;
}

export interface CustomFieldConfigResponse {
  success: boolean;
  message: string;
  data: CustomFieldConfig[];
}

export interface CustomFieldValueItem {
  customFieldId: string;
  fieldType: string;
  customListId: string | null;
  value: ApiCustomFieldValue;
}

export interface CustomFieldValuesInner {
  moduleName: 'Appointment';
  appointmentId: string;
  customField: CustomFieldValueItem[];
}
export interface CustomFieldValuesTenantBlock {
  tenantId: string;
  data: CustomFieldValuesInner[];
}

export interface CustomFieldValuesApiResponse {
  success: boolean;
  message: string;
  data: CustomFieldValuesTenantBlock[];
}
