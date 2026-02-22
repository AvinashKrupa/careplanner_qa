import { useMemo } from 'react';
import {
  DocumentFormField,
  FieldsType,
} from '@/pages/Calendar/components/AppointmentDialog/TabComponents/documents/documentForms/types';
import { SignatureValue } from '@/pages/Calendar/components/AppointmentDialog/types';
import { resolveFieldType } from '@/pages/Calendar/components/AppointmentDialog/TabComponents/documents/utils';

export const useDynamicDefaultValues = (
  dynamicFields: DocumentFormField[],
): Record<string, unknown> => {
  return useMemo(() => {
    const dv: Record<string, unknown> = {};

    dynamicFields.forEach((f) => {
      const key = f.id ?? f.name;

      // ✅ normalize type safely
      const type: FieldsType | undefined = resolveFieldType(f.type);

      const savedValue = f.value;
      const customListValues = f.customListValues;
      const settingDefault = f.settings?.defaultValue;

      /* ---------------------------------
       * Case 1: existing saved value
       * --------------------------------- */
      if (
        savedValue !== undefined &&
        savedValue !== null &&
        savedValue !== ''
      ) {
        if (Array.isArray(savedValue)) {
          dv[key] = savedValue;
          return;
        } else if (type === 'date') {
          const d = new Date(savedValue);
          dv[key] = isNaN(d.getTime()) ? null : d;
          return;
        } else if (type === 'toggle') {
          dv[key] = savedValue === 'toggle_yes';
          return;
        } else if (type === 'signature') {
          if (typeof savedValue === 'string') {
            try {
              dv[key] = JSON.parse(savedValue) as SignatureValue;
            } catch {
              dv[key] = undefined;
            }
          } else {
            dv[key] = savedValue as SignatureValue;
          }
          return;
        }

        dv[key] = savedValue;
        return;
      }

      /* ---------------------------------
       * Case 2: custom list values
       * --------------------------------- */
      if (customListValues?.length) {
        const ids = customListValues.map((v) => v.customListItemId);

        if (
          type === 'multiselectDropdown' ||
          type === 'checkboxes' ||
          type === 'checkbox'
        ) {
          dv[key] = ids;
          return;
        }

        if (type === 'singleSelectDropdown' || type === 'multipleChoice') {
          dv[key] = ids[0] ?? '';
          return;
        }
      }

      /* ---------------------------------
       * Case 3: default values
       * --------------------------------- */
      switch (type) {
        case 'toggle':
          dv[key] = false;
          break;

        case 'checkbox':
        case 'checkboxes':
        case 'multiselectDropdown':
          dv[key] = [];
          break;

        case 'multipleChoice':
        case 'singleSelectDropdown':
          dv[key] = '';
          break;

        case 'date': {
          if (settingDefault) {
            const date = new Date(settingDefault);
            dv[key] = isNaN(date.getTime()) ? null : date;
          } else {
            dv[key] = null;
          }
          break;
        }

        case 'paragraph':
        case 'singleLineText':
        case 'description':
          dv[key] = '';
          break;

        default:
          // ✅ safe fallback for unknown / unsupported field types
          dv[key] = '';
      }
    });

    return dv;
  }, [dynamicFields]);
};
