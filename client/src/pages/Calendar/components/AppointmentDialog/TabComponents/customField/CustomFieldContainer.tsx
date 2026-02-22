import { Controller, useFormContext } from 'react-hook-form';
import { fieldTypeMap } from '../documents/documentForms/fields';
import { CustomFieldConfig } from './cutomFieldType';
import { useCustomFields } from './useCustomFields';
import { usePermissions } from '@/pages/Calendar/contextProvider/PermissionProvider';
import { Permissions } from '@/lib/permissions';
import { CalendarAppointment } from '@/pages/Calendar/eventTypes';

type CustomFieldContainerProps = {
  appointmentId?: string;
  onDynamicFieldsLoaded?: (fields: CustomFieldConfig[]) => void;
  mode?: 'create' | 'edit';
  appointment?: CalendarAppointment
};

const CustomFieldContainer: React.FC<CustomFieldContainerProps> = ({
  mode,
  appointmentId,
  onDynamicFieldsLoaded,
  appointment,
}) => {
  const {
    control,
    formState: { errors },
  } = useFormContext();

  const { dynamicFields, loading, error } = useCustomFields({
    appointmentId,
    onDynamicFieldsLoaded,
  });

  const userId = sessionStorage.getItem("userId");
  const appointmentStaffId =
  Array.isArray(appointment?.staffs) && appointment.staffs.length > 0
    ? appointment.staffs[0].staffId
    : null;
  const activePermission =
  String(userId) === String(appointmentStaffId)
    ? Permissions.APPOINTMENT_INFO
    : Permissions.OTHER_APPOINTMENT_INFO;  
  const { isFullAccess, isViewOnly } = usePermissions();
  const canEditAppointmentInfo = isFullAccess(activePermission);
  const canViewAppointmentInfo = isViewOnly(activePermission);
  const isReadOnly = canViewAppointmentInfo && !canEditAppointmentInfo && mode === 'edit';

  if (loading) {
    return (
      <div className="p-3">
        <div className="cpl-text-dark mb-3 font-semibold text-sm">
          Custom Fields
        </div>
        <div>Loading custom fields…</div>
      </div>
    );
  }

  if (!loading && !error && dynamicFields.length === 0) {
    return (
      <div className="p-3">
        <div className="cpl-text-dark mb-3 font-semibold text-sm">
          Custom Fields
        </div>
        <div>No custom fields.</div>
      </div>
    );
  }

  return (
    <div className="p-3">
      <div className="cpl-text-dark mb-3 font-semibold text-sm">
        Custom Fields
      </div>

      <div className="flex flex-col gap-4">
        {dynamicFields.map((field) => {
          const FieldComponent = fieldTypeMap[field.type];
          if (!FieldComponent) return null;

          const name = `customFields.${field.id}`;
          const fieldError = (errors?.customFields as any)?.[field.id]
            ?.message as string | undefined;

          return (
            <Controller
              key={field.id}
              name={name}
              control={control}
              defaultValue={field.settings.defaultValue ?? ''}
              rules={{ required: field.settings.required }}
              render={({ field: rhfField }) => {
                const commonProps = {
                  label: field.name,
                  required: field.settings.required,
                  error: fieldError,
                  value: rhfField.value,
                  onChange: rhfField.onChange,
                  field,
                  options: field.values ?? [],
                  addButtonLabel: 'Add',
                  disabled: isReadOnly,
                  showClear: field.settings.showClear ?? false,
                  onClear: () => rhfField.onChange(''),
                };

                return <FieldComponent {...rhfField} {...commonProps} />;
              }}
            />
          );
        })}
      </div>
    </div>
  );
};

export default CustomFieldContainer;
