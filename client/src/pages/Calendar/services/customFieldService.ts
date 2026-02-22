import axiosInstance from '../../../services';
import {
  ApiCustomFieldValue,
  CustomFieldConfig,
  CustomFieldConfigResponse,
  CustomFieldsState,
  CustomFieldValuesApiResponse,
  CustomFieldValuesInner,
  SaveCustomFieldsRequest,
} from '../components/AppointmentDialog/TabComponents/customField/cutomFieldType';
import { CustomFieldMap } from '../components/AppointmentDialog/TabComponents/documents/documentForms/fields';
import { API_ENDPOINTS } from './apiEndpoints';

export const getCustomFieldConfigs = async (
  organizationId: string,
  module: string,
): Promise<CustomFieldConfigResponse> => {
  try {
    const response = await axiosInstance.get<CustomFieldConfigResponse>(
      API_ENDPOINTS.customField.getConfigs,
      {
        headers: {
          Accept: 'application/json',
        },
        params: {
          organizationId,
          module,
        },
      },
    );

    return response.data;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const saveAppointmentCustomFieldsApi = async (
  payload: SaveCustomFieldsRequest,
): Promise<void> => {
  await axiosInstance.post(API_ENDPOINTS.customField.saveValues, payload, {
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
  });
};

export const buildCustomFieldsPayload = (
  tenantId: string,
  appointmentId: string,
  customFields: CustomFieldsState,
  configs: CustomFieldConfig[],
): SaveCustomFieldsRequest => {
  const dummyData = {
    valueListItemId: '',
    label: '',
  }; 

  const fieldsArray = Object.entries(customFields).map(
    ([customFieldId, rawValue]) => {
      const cfg = configs.find((c) => c.id === customFieldId);
      if (!cfg) {
        return {
          customFieldId,
          fieldType: 'unknown',
          customListId: null,
          value: rawValue as ApiCustomFieldValue,
        };
      }

      const { type: fieldType, settings, values } = cfg;

      let value: ApiCustomFieldValue;
      
      switch (fieldType) {
        case 'toggle': {
          const onValue = values?.[1];
          const offValue = values?.[0];
          value = rawValue
            ? onValue
              ? [{ valueListItemId: onValue.value, label: onValue.label }]
              : [dummyData]
            : offValue
              ? [{ valueListItemId: offValue.value, label: offValue.label }]
              : [dummyData];
          break;
        }

        case 'singleSelectDropdown': {
          const selected = values?.find((v) => v.value === rawValue) || null;
          // always array with at least dummyData
          value = selected
            ? [
                {
                  valueListItemId: selected.value,
                  label: selected.label,
                },
              ]
            : [dummyData];
          break;
        }

        case 'multipleChoice': {
          const selected = values?.find((v) => v.value === rawValue) || null;
          value = selected
            ? [
                {
                  valueListItemId: selected.value,
                  label: selected.label,
                },
              ]
            : [dummyData];
          break;
        }

        case 'multiselectDropdown': {
          const ids = Array.isArray(rawValue) ? rawValue : [];
          const mapped =
            ids
              .map((id) => values?.find((v) => v.value === id))
              .filter(Boolean)
              .map((v) => ({
                valueListItemId: v!.value,
                label: v!.label,
              })) ?? [];

          // if nothing selected, send [dummyData]
          value = mapped.length > 0 ? mapped : [dummyData];
          break;
        }

        case 'checkbox':
        case 'checkboxes': {
          const ids = Array.isArray(rawValue) ? rawValue : [];
          const mapped =
            ids
              .map((id) => values?.find((v) => v.value === id))
              .filter(Boolean)
              .map((v) => ({
                valueListItemId: v!.value,
                label: v!.label,
              })) ?? [];

          value = mapped.length > 0 ? mapped : [dummyData];
          break;
        }

        case 'date':
          value = rawValue ? String(rawValue) : '';
          break;

        case 'singleLineText':
        case 'paragraph':
        case 'description':
          value = (rawValue ?? '') as string;
          break;
        case 'signature':
          value = rawValue && rawValue?.signature ? rawValue.signature : '';
          break;
        default:
          value = rawValue as ApiCustomFieldValue;
      }

      return {
        customFieldId,
        fieldType: CustomFieldMap[fieldType],
        customListId: settings.customListId ?? null,
        value,
      };
    },
  );

  return {
    tenantId,
    data: [
      {
        moduleName: 'Schedule Appointment',
        appointmentId,
        customField: fieldsArray,
      },
    ],
  };
};

export const getAppointmentCustomFieldValues = async (
  organizationId: string,
  appointmentId: string,
): Promise<CustomFieldValuesInner | null> => {
  const res = await axiosInstance.get<CustomFieldValuesApiResponse>(
    API_ENDPOINTS.customField.getValues,
    {
      headers: { Accept: 'application/json' },
      params: { organizationId, appointmentId, module: 'Schedule Appointment' },
    },
  );

  const tenantBlock = res.data.data?.[0];
  const inner = tenantBlock?.data?.[0] ?? null;
  return inner;
};

export const updateAppointmentCustomFieldsApi = async (
  payload: SaveCustomFieldsRequest,
): Promise<void> => {
  await axiosInstance.put(API_ENDPOINTS.customField.updateValues, payload, {
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
  });
};
