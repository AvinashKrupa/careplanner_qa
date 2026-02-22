import { ReactElement, useEffect, useRef, useState } from 'react';
import { useForm, Controller, FormProvider } from 'react-hook-form';
import { fieldTypeMap } from './fields';
import { FieldsType, FormRendererProps } from './types';
import { Button } from '@/components/ui/button';
import { yupResolver } from '@hookform/resolvers/yup';
import { getFieldChangeHandler } from './buildYupSchemaFromFields';
import { useOrganization } from '@/hooks/useOrganization';
import { useLoadDynamicFields } from '@/hooks/useLoadDynamicFields';
import { useDynamicDefaultValues } from '@/hooks/useDynamicDefaultValues';
import { useDynamicValidationSchema } from '@/hooks/useDynamicValidationSchema';
import { ConfirmDeleteDialog } from '@/pages/Calendar/components/AppointmentSummaryDialog/AppointmentSummaryConfirmDeleteDialog';
import { SignatureValue } from '../../../types';
import { resolveFieldType } from '../utils';
import { ErrorItem } from '../../../Error/context/ValidationRules/types';

const FormRenderer = ({
  fields = [],
  onSubmit,
  submitButtonLabel = 'Submit',
  mode = 'create',
  cancelButtonLabel,
  onCancel,
  disabled = false,
  hideActions = false,
  setFormError,
  onSyncErrorsToContext,
}: FormRendererProps): ReactElement => {
  const [isConfirmationDialog, setIsConfirmationDialog] =
    useState<boolean>(false);
  const { organizationId } = useOrganization();

  // ✅ Build defaultValues based on enriched dynamic fields
  const dynamicFields = useLoadDynamicFields(fields, organizationId);
  const defaultValues = useDynamicDefaultValues(dynamicFields);
  const validationSchema = useDynamicValidationSchema(dynamicFields);

  const methods = useForm({
    defaultValues,
    resolver: yupResolver(validationSchema),
    mode: 'onBlur',
  });

  const {
    control,
    handleSubmit,
    formState: { errors, dirtyFields, isDirty },
    getValues,
  } = methods;

  useEffect(() => {
    if (!setFormError) return;

    const errorNodes: Record<string, { message: string; type: string }> = {};
    const errorItems: ErrorItem[] = [];

    Object.entries(errors).forEach(([fieldId, error]) => {
      if (!error?.message) return;

      const message = String(error.message).trim();
      if (!message) return;

      errorNodes[fieldId] = { message, type: 'error' };
      errorItems.push({
        tab: 'document',
        message,
        fields: [fieldId],
        severity: 2,
      });
    });

    if (Object.keys(errorNodes).length > 0) {
      setFormError(Object.values(errorNodes) as any);
    }

    if (onSyncErrorsToContext && errorItems.length > 0) {
      onSyncErrorsToContext(errorItems, 0);
    }
  }, [errors, setFormError, onSyncErrorsToContext]);

  const internalOnSubmit = (
    data: Record<string, unknown>,
    formType?: string,
  ): void => {
    let filteredData = data;

    // Send only dirty fields in edit mode
    if (mode === 'edit') {
      filteredData = Object.keys(dirtyFields).reduce((acc, key) => {
        acc[key] = data[key];
        return acc;
      }, {});
    }

    const formFieldPayload = dynamicFields
      .filter((field) => {
        // Only send dirty fields in edit mode
        return mode === 'edit' ? filteredData.hasOwnProperty(field.id) : true;
      })
      .map((field) => {
        const fieldValue = filteredData[field.id];
        const { type, settings, values } = field;

        let value = fieldValue;

        switch (type as FieldsType) {
          case 'toggle':
            value = fieldValue ? 'toggle_yes' : 'toggle_no';
            break;

          case 'singleSelectDropdown':
          case 'multipleChoice':
            if (fieldValue) {
              const found = values?.find((v) => v.value === fieldValue);
              value = found ? { id: found.value, label: found.label } : null;
            }
            break;

          case 'multiselectDropdown':
          case 'checkbox':
            if (Array.isArray(fieldValue)) {
              value = fieldValue
                .map((vId) => values?.find((v) => v.value === vId))
                .filter(Boolean)
                .map((v) => ({ id: v!.value, label: v!.label }));
            }
            break;

          case 'date':
            value = fieldValue ? String(fieldValue) : null;
            break;

          case 'singleLineText':
          case 'paragraph':
          case 'description':
            value = fieldValue ?? '';
            break;
          case 'signature': {
            const sig = fieldValue as SignatureValue | undefined;
            value = sig ?? null; // already has dataUrl, signedAt, signedByStaffName
            break;
          }

          default:
            value = fieldValue;
        }

        return {
          fieldId: field.id,
          fieldType: type,
          customListId: settings?.customListId ?? null,
          value,
        };
      });
    if (onSubmit) onSubmit(formFieldPayload, formType);
  };

  const handleFormButtonClick = (
    e?: React.BaseSyntheticEvent,
    formType?: string,
  ): void => {
    e?.preventDefault();
    if (internalOnSubmit) {
      handleSubmit((data) => internalOnSubmit(data, formType))();
    }
  };

  const handleDraftSubmit = (): void => {
    const data = getValues(); // 👈 NO validation
    internalOnSubmit(data, 'Drafted');
  };

  return (
    <FormProvider {...methods}>
      <form className="flex flex-col gap-4 text-left">
        {dynamicFields.map((field) => {
          const FieldComponent = fieldTypeMap[resolveFieldType(field.type)];
          if (!FieldComponent) return null;

          return (
            <Controller
              key={field.id}
              name={field.id}
              control={control}
              disabled={disabled}
              rules={{ required: !!field?.settings?.required }}
              render={({ field: controllerField }) => {
                const handleChange = getFieldChangeHandler(
                  field.type,
                  controllerField.onChange,
                );
                return (
                  <FieldComponent
                    {...controllerField}
                    label={field.name}
                    required={!!field?.settings?.required}
                    error={errors?.[field.id]?.message as string}
                    value={controllerField.value}
                    onChange={handleChange}
                    field={field}
                    options={field.values ?? []}
                    addButtonLabel="Add"
                    disabled={disabled}
                  />
                );
              }}
            />
          );
        })}
        {!disabled && !hideActions && (
          <div className="border-t mt-4 pt-4 flex justify-end gap-3 -mx-4 px-4">
            {cancelButtonLabel?.length ? (
              <Button
                variant="outline"
                onClick={() => {
                  setIsConfirmationDialog(true);
                }}
                disabled={!isDirty}
              >
                {cancelButtonLabel}
              </Button>
            ) : null}
            <Button
              variant="default"
              onClick={(e) => handleFormButtonClick(e, 'Submitted')}
              disabled={!isDirty}
            >
              {submitButtonLabel}
            </Button>
          </div>
        )}
      </form>
      <ConfirmDeleteDialog
        isOpen={isConfirmationDialog}
        onConfirm={handleDraftSubmit}
        onCancel={onCancel}
        buttonLabel="Yes"
        cancelLabel="No"
        title="Save as Draft"
        message="Do you wish to save the form as draft?"
        hideCancel={false}
        onClose={() => {
          setIsConfirmationDialog(false);
        }}
      />
    </FormProvider>
  );
};

export default FormRenderer;
