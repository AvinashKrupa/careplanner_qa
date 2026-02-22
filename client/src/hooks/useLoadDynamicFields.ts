import { useEffect, useMemo, useState } from 'react';
import { DocumentFormField } from '@/pages/Calendar/components/AppointmentDialog/TabComponents/documents/documentForms/types';
import { getFormCustomFieldsAppointment } from '@/pages/Calendar/services/documentService';
import { CustomFieldConfig } from '@/pages/Calendar/components/AppointmentDialog/TabComponents/customField/cutomFieldType';
import { resolveFieldType } from '@/pages/Calendar/components/AppointmentDialog/TabComponents/documents/utils';

type FieldType = DocumentFormField | CustomFieldConfig;

const FETCHABLE_TYPES = new Set([
  'multiselectDropdown',
  'singleSelectDropdown',
  'multipleChoice',
  'checkboxes',
  'checkbox',
  'toggle',
  'SW_FLDCTRL',
  'DD_FLDCTRL',
  'RB_FLDCTRL',
  'MSDD_FLDCTRL',
  'CB_FLDCTRL',
]);

export const useLoadDynamicFields = (
  fields: FieldType[],
  organizationId: string,
): FieldType[] => {
  const [dynamicFields, setDynamicFields] = useState<FieldType[]>(fields);

  const normalizedFields = useMemo<FieldType[]>(
    () =>
      fields.map((field) => {
        const resolvedType = resolveFieldType(field.type);

        return resolvedType ? { ...field, type: resolvedType } : field;
      }),
    [fields],
  );

  useEffect(() => {
    const load = async (): Promise<void> => {
      const enriched = await Promise.all(
        normalizedFields.map(async (field) => {
          const fieldType = resolveFieldType(field.type);
          
          const needsFetch =
            fieldType &&
            FETCHABLE_TYPES.has(fieldType) &&
            field.settings?.customListId;

          if (!needsFetch) return field;

          const data = await getFormCustomFieldsAppointment(
            field.settings.customListId,
            organizationId,
          );

          return {
            ...field,
            values:
              data?.customListValues?.map(
                (v: { value: string; customListValueId: string }) => ({
                  label: v.value,
                  value: v.customListValueId,
                }),
              ) ?? [],
          };
        }),
      );

      setDynamicFields(enriched);
    };

    load();
  }, [normalizedFields, organizationId]);

  return dynamicFields;
};
