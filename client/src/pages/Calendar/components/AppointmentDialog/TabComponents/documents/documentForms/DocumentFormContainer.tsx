import { FC, useCallback, useEffect, useState } from 'react';
import { DocumentFormListContainer } from './DocumentFormListContainer';
import { DocumentFormFieldContainer } from './DocumentFormFieldContainer';
import {
  ArrowLeftIcon,
  EditPencilIcon,
  FileDownloadIcon,
} from '@nds/icon-library';
import { Button } from '@/components/ui/button';
import {
  getFormsByAppointment,
  updateFormToAppointment,
} from '@/pages/Calendar/services/documentService';
import { DocumentForm } from './types';
import { EmptyForm } from './EmptyForm';
import { useOrganization } from '@/hooks/useOrganization';
import FormRenderer from './FormRenderer';
import { showToast } from '@/pages/Calendar/utils/toastUtils';
import { useFormContext } from 'react-hook-form';
import { useAppointmentDialogError } from '../../../Error/hooks/useAppointmentDialogError';
import { ErrorItem } from '../../../Error/context/ValidationRules/types';

interface DocumentFormContainerProps {
  onClose: () => void;
  appointmentId: string;
  appointmentDataForm?: DocumentForm;
  isPreview?: boolean;
  onFormEdit: (formId: string) => void;
  onFormDownload?: (formId: string) => void;
}

export const DocumentFormContainer: FC<DocumentFormContainerProps> = ({
  onClose,
  appointmentId,
  appointmentDataForm,
  isPreview,
  onFormEdit,
  onFormDownload,
}) => {
  const { organizationId } = useOrganization();
  const [selectedForm, setSelectedForm] = useState<DocumentForm | null>(
    appointmentDataForm || null,
  );
  const [formsList, setFormsList] = useState<DocumentForm[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const { getValues } = useFormContext();
  const { appointmentInfo } = getValues();
  const {
    syncErrorsToTab,
    syncBackendErrorsToTabs,
    clearTabErrorsByMessage,
    clearErrorsForTab,
    setDocFormError,
  } = useAppointmentDialogError();

  /** clear all document form errors from context */
  const clearDocFormErrors = useCallback((): void => {
    if (setDocFormError) {
      setDocFormError(null);
    }
    if (clearErrorsForTab) {
      clearErrorsForTab('document');
    }
  }, [setDocFormError, clearErrorsForTab]);

  /** Back button handler — clear errors then close */
  const handleBack = useCallback((): void => {
    clearDocFormErrors();
    onClose();
  }, [onClose, clearDocFormErrors]);

  const onSubmit = async (
    formFieldPayload: Record<string, unknown>,
    formType?: string,
  ): Promise<void> => {
    let hasErrors = false;
    const payload = {
      tenantId: organizationId,
      status: formType,
      data: [
        {
          formId: appointmentDataForm?.formId,
          appointmentFormId: appointmentDataForm?.appointmentFormId,
          appointmentId: appointmentId,
          formField: formFieldPayload,
        },
      ],
    };
    try {
      await updateFormToAppointment(appointmentId, payload);
      showToast(
        formType === 'Drafted' ? 'Form Drafted' : 'Form Submitted',
        'success',
      );
      clearDocFormErrors();
    } catch (error) {
      showToast(error.message, 'error');
      const rules = error?.response?.data?.errors;
      if (Array.isArray(rules) && rules.length && syncBackendErrorsToTabs) {
        syncBackendErrorsToTabs(rules);
        hasErrors = true;
      }
    }
    if (!hasErrors) {
      onClose();
    }
  };

  useEffect(() => {
    let mounted = true;
    const fetchForms = async (): Promise<void> => {
      setLoading(true);
      clearTabErrorsByMessage(
        'documents',
        'No forms available for this appointment.',
      );
      clearTabErrorsByMessage(
        'documents',
        'Unable to load forms. Please retry.',
      );

      try {
        const forms = await getFormsByAppointment(
          appointmentInfo?.service || '',
        );

        if (!mounted) return;
        setFormsList(forms?.forms ?? []);
        if (forms?.forms?.length === 0) {
          syncErrorsToTab([
            {
              fieldName: 'forms',
              message: 'No forms available for this appointment.',
              tab: 'documents',
              severity: 'error',
            },
          ]);
        }
      } catch (error) {
        console.error('Error fetching forms:', error);
        syncErrorsToTab([
          {
            fieldName: 'apiError',
            message: 'Unable to load forms. Please retry',
            tab: 'documents',
            severity: 'error',
          },
        ]);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    if (!appointmentDataForm) {
      fetchForms();
    }

    return () => {
      mounted = false;
    };
  }, [appointmentId, appointmentInfo?.service, appointmentDataForm]);

  return (
    <div className="flex flex-col h-full w-full">
      {/* Header */}
      <div className="w-full flex justify-between items-center border-b px-4 py-2 ">
        <div className="flex items-center gap-2">
          <button type="button" onClick={handleBack}>
            <ArrowLeftIcon
              width={24}
              height={24}
              color="var(--color-cpl-stone)"
            />
          </button>
          {isPreview && appointmentDataForm?.appointmentFormId ? (
            <h2 className="text-[17px] font-semibold">
              View Form -{' '}
              <span className="text-cpl-primary-blue">
                {appointmentDataForm?.formTitle}
              </span>
            </h2>
          ) : appointmentDataForm?.status === 'Deleted' ? (
            <h2 className="text-[17px] font-semibold">
              Add to the appointment -{' '}
              <span className="text-cpl-primary-blue">
                {appointmentDataForm?.formTitle}
              </span>
            </h2>
          ) : appointmentDataForm?.appointmentFormId ? (
            <h2 className="text-[17px] font-semibold">
              Edit Form -{' '}
              <span className="text-cpl-primary-blue">
                {appointmentDataForm?.formTitle}
              </span>
            </h2>
          ) : (
            <h2 className="text-[17px] font-semibold">Add Form</h2>
          )}
        </div>
        {isPreview && (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() =>
                onFormDownload(appointmentDataForm.appointmentFormId)
              }
              className="rounded-[4px] font-semibold hover:opacity-70 transition-opacity"
              title="Download"
            >
              <FileDownloadIcon width="16px" height="16px" /> Download
            </Button>

            <Button
              variant="default"
              onClick={() => {
                onClose();
                onFormEdit(appointmentDataForm?.appointmentFormId);
              }}
              className="rounded-[4px]"
            >
              <EditPencilIcon /> Edit Form
            </Button>
          </div>
        )}
      </div>

      {appointmentDataForm?.appointmentFormId ? (
        <div className="flex-1 overflow-y-auto px-4 py-2">
          <FormRenderer
            fields={appointmentDataForm?.formFields}
            onSubmit={onSubmit}
            submitButtonLabel={
              appointmentDataForm?.status === 'Deleted'
                ? 'Add To Appointment'
                : 'Submit Form'
            }
            cancelButtonLabel=""
            mode="edit"
            onCancel={handleBack}
            disabled={isPreview}
            setFormError={setDocFormError}
            onSyncErrorsToContext={(errorItems) => {
              if (syncErrorsToTab && Array.isArray(errorItems)) {
                syncErrorsToTab(errorItems as ErrorItem[]);
              }
            }}
          />
        </div>
      ) : (
        // {/* Two-column layout */}
        <div className="flex flex-1 overflow-hidden">
          {/* Left side - Form List with border on container */}
          <div className="w-full max-w-[221px] border-r flex flex-col">
            <div className="overflow-y-auto flex-1">
              <DocumentFormListContainer
                formsList={formsList}
                onFormSelect={setSelectedForm}
                selectedFormId={selectedForm?.id}
                loading={loading}
              />
            </div>
          </div>

          {/* Right side - Form Fields */}
          <div className="flex-1 overflow-y-auto">
            {selectedForm ? (
              <DocumentFormFieldContainer
                selectedForm={selectedForm}
                appointmentId={appointmentId}
                onClose={handleBack}
              />
            ) : (
              <EmptyForm loading={loading} />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
