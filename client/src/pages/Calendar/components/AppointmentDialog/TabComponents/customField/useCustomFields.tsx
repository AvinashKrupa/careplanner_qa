import { useContext, useEffect, useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { CRMContext } from '@/pages/Calendar/contextProvider/CrmProvider';
import { useLoadDynamicFields } from '@/hooks/useLoadDynamicFields';
import { useOrganization } from '@/hooks/useOrganization';
import { getAppointmentCustomFieldValues } from '@/pages/Calendar/services/customFieldService';
import { CustomFieldConfig } from './cutomFieldType';

interface UseCustomFieldsParams {
  appointmentId?: string;
  onDynamicFieldsLoaded?: (fields: CustomFieldConfig[]) => void;
}

interface UseCustomFieldsReturn {
  dynamicFields: CustomFieldConfig[];
  loading: boolean;
  error: string | null;
}

export const useCustomFields = ({
  appointmentId,
  onDynamicFieldsLoaded,
}: UseCustomFieldsParams): UseCustomFieldsReturn => {
  const crm = useContext(CRMContext);
  const {
    setValue,
  } = useFormContext();
  const { organizationId } = useOrganization();

  const [fields, setFields] = useState<CustomFieldConfig[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const dynamicFields = useLoadDynamicFields(fields, organizationId);

  // 1) Load configs
  useEffect(() => {
    if (!crm) return;
    let cancelled = false;

    const load = async (): Promise<void> => {
      setLoading(true);
      setError(null);
      try {
        const data = await crm.fetchCustomFieldConfigs?.('Appointment');
        if (!cancelled && data) {
          setFields(data);
        }
      } catch (e: any) {
        if (!cancelled) {
          setError(e?.message ?? 'Unknown error');
          setFields([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    if (crm.customFieldConfigs && crm.customFieldConfigs.length > 0) {
      setFields(crm.customFieldConfigs);
    } else {
      load();
    }

    return () => {
      cancelled = true;
    };
  }, [appointmentId]); // Removed crm from dependency, as it is causing infinite loop (Need to confirm from Shubhi)

  // 2) Notify parent when options loaded
  useEffect(() => {
    if (dynamicFields.length && onDynamicFieldsLoaded) {
      onDynamicFieldsLoaded(dynamicFields);
    }
  }, [dynamicFields, onDynamicFieldsLoaded]);

  // 3) Prefill values in edit mode
  useEffect(() => {
    if (!appointmentId) return;
    if (!dynamicFields.length) return;

    let cancelled = false;

    (async () => {
      try {
        const res = await getAppointmentCustomFieldValues(
          organizationId,
          appointmentId,
        );

        const items = res?.customField ?? [];
        items.forEach((item) => {
          const name = `customFields.${item.customFieldId}`;
          switch (item.fieldType) {
            case 'SW_FLDCTRL':
              const customValue = dynamicFields?.find(
                (field) => field?.id === item?.customFieldId,
              );
              const optionIndex = customValue?.values?.findIndex(
                (v) => v?.value === item?.value[0]?.valueListItemId,
              );
              const option = optionIndex === 1 ? true : false;

              setValue(name, option, {
                shouldDirty: false,
              });
              break;

            case 'DD_FLDCTRL':
            case 'RB_FLDCTRL': {
              const arr: any[] = Array.isArray(item.value) ? item.value : [];
              const first = arr[0];
              const id = first?.valueListItemId ?? '';
              setValue(name, id, { shouldDirty: false });
              break;
            }

            case 'MSDD_FLDCTRL':
            case 'CB_FLDCTRL': {
              const arr: any[] = Array.isArray(item.value) ? item.value : [];
              const ids = arr.map((v) => v.valueListItemId).filter(Boolean);
              setValue(name, ids, { shouldDirty: false });
              break;
            }

            case 'DTPK_FLDCTRL':
              setValue(name, item.value ?? '', { shouldDirty: false });
              break;

            case 'TB_FLDCTRL':
            case 'TA_FLDCTRL':
            case 'DSC_FLDCTRL':
              setValue(name, item.value ?? '', { shouldDirty: false });
              break;

            default:
              setValue(name, item.value, { shouldDirty: false });
          }
        });
      } catch (e) {
        if (!cancelled) {
          console.error('Failed to prefill custom field values', e);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [appointmentId, dynamicFields, organizationId, setValue]);

  return { dynamicFields, loading, error };
};
