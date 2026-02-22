/* eslint-disable max-lines-per-function */
import { generateFormPdf } from '@/pages/Calendar/utils/generateFormPdf';
import { FC, useState, useCallback, useEffect } from 'react';
import { DocumentUploader } from './DocumentUploader';
import { CalendarAppointment } from '@/pages/Calendar/eventTypes';
import { showToast } from '@/pages/Calendar/utils/toastUtils';
import {
  deleteDocument,
  downloadDocument,
  getDocumentPreviewUrl,
  getDocuments,
  uploadDocument,
  getForms,
  deleteForm,
  getFormByIdAppointment,
} from '@/pages/Calendar/services/documentService';
import { DocumentFormContainer } from './documentForms/DocumentFormContainer';
import { useOrganization } from '@/hooks/useOrganization';
import { DocumentForm } from './documentForms/types';
import { useAppointmentDialogError } from '../../Error/hooks/useAppointmentDialogError';

export interface UploadedFile {
  id: string;
  name: string;
  type: string;
  url?: string;
}

export interface DocumentsTabProps {
  appointment: CalendarAppointment;
  mode: 'create' | 'edit' | 'view';
}

export const DocumentsTab: FC<DocumentsTabProps> = ({ appointment, mode }) => {
  const { organizationId } = useOrganization();
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [forms, setForms] = useState<DocumentForm[]>([]);
  const [appointmentDataForm, setAppointmentDataForm] =
    useState<DocumentForm>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [showFormContainer, setShowFormContainer] = useState(false);
  const [isPreview, setIsPreview] = useState<boolean>(false);
  const isReadOnly = mode === 'view';
  const { syncErrorsToTab, clearTabErrorsByMessage } =
    useAppointmentDialogError();

  // Fetch documents function - separate initial loading from background refresh
  const fetchDocuments = useCallback(
    async (isInitial = false) => {
      clearTabErrorsByMessage('documents', 'Failed to load documents');
      try {
        if (isInitial) {
          setIsInitialLoading(true);
        }

        const docs = await getDocuments(appointment?.appointmentId);
        const mappedDocs: UploadedFile[] = docs.map((d) => ({
          id: d.documentId,
          name: d.documentName,
          url: d.documentPath,
          type: d.documentName.split('.').pop() || '',
        }));
        setUploadedFiles(mappedDocs);
      } catch (error) {
        console.error('Error fetching documents:', error);
        syncErrorsToTab([
          {
            fieldName: 'documents',
            message: 'Failed to load documents',
            tab: 'documents',
            severity: 'error',
          },
        ]);
      } finally {
        if (isInitial) {
          setIsInitialLoading(false);
        }
      }
    },
    [appointment?.appointmentId],
  );

  // Fetch forms function
  const fetchForms = useCallback(
    async (isInitial = false) => {
      clearTabErrorsByMessage('documents', 'Failed to load forms');
      try {
        if (isInitial) {
          setIsInitialLoading(true);
        }

        const formsData = await getForms(
          appointment?.appointmentId,
          organizationId || '',
        );
        setForms(formsData);
      } catch (error) {
        console.error('Error fetching forms:', error);
        syncErrorsToTab([
          {
            fieldName: 'forms',
            message: 'Failed to load forms',
            tab: 'documents',
            severity: 'error',
          },
        ]);
      } finally {
        if (isInitial) {
          setIsInitialLoading(false);
        }
      }
    },
    [appointment?.appointmentId, organizationId],
  );

  // Fetch both documents and forms on mount
  useEffect(() => {
    if (appointment?.appointmentId && organizationId) {
      Promise.all([fetchDocuments(true), fetchForms(true)]);
    }
  }, [appointment?.appointmentId, organizationId, fetchDocuments, fetchForms]);

  // ✅ OPTIMISTIC FILE UPLOAD
  const handleFileUpload = useCallback(
    async (files: FileList) => {
      if (!files?.length) return;

      const allowedExtensions = [
        '.doc',
        '.docx',
        '.pdf',
        '.png',
        '.jpg',
        '.jpeg',
        '.xls',
        '.xlsx',
        '.csv',
        '.pptx',
      ];

      const invalidFiles = Array.from(files).filter((file) => {
        const ext = '.' + file.name.split('.').pop()?.toLowerCase();
        return !allowedExtensions.includes(ext);
      });

      if (invalidFiles.length > 0) {
        showToast('Invalid file type.', 'error');
        return;
      }

      const newFiles: UploadedFile[] = Array.from(files).map((file) => ({
        id: `temp-${Date.now()}-${file.name}`,
        name: file.name,
        type: file.name.split('.').pop() || '',
        url: undefined,
      }));

      // ✅ Add files to UI IMMEDIATELY (optimistic update)
      setUploadedFiles((prev) => [...prev, ...newFiles]);
      setIsUploading(true);

      try {
        // Upload in background
        for (const file of Array.from(files)) {
          await uploadDocument(file, appointment?.appointmentId || '');
        }

        showToast(
          `Successfully uploaded ${files.length} file${files.length > 1 ? 's' : ''}`,
          'success',
        );

        // ✅ Silently refresh from backend (no full loader)
        await fetchDocuments(false);
      } catch (error) {
        console.error('Error uploading files:', error);
        showToast('Failed to upload files', 'error');

        // ✅ Rollback: Remove temporary files on error
        setUploadedFiles((prev) =>
          prev.filter((f) => !f.id.startsWith('temp-')),
        );
      } finally {
        setIsUploading(false);
      }
    },
    [appointment?.appointmentId, fetchDocuments],
  );

  const handleFileDownload = useCallback(
    async (fileId: string) => {
      try {
        // 🔽 Call the backend API to get the file blob
        const blob = await downloadDocument(fileId);

        // 🧩 Create a temporary link element to trigger browser download
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;

        // Get filename from response headers or fallback
        const file = uploadedFiles.find((f) => f.id === fileId);
        a.download = file?.name || 'document';

        document.body.appendChild(a);
        a.click();
        a.remove();

        // Cleanup memory
        window.URL.revokeObjectURL(url);

        showToast('File downloaded successfully', 'success');
      } catch (error) {
        console.error('Error downloading file:', error);
        showToast('Failed to download file', 'error');
      }
    },
    [uploadedFiles],
  );

  const handleFileRemove = useCallback(
    async (fileId: string) => {
      const originalFiles = [...uploadedFiles];

      // ✅ Remove file from UI IMMEDIATELY (optimistic update)
      setUploadedFiles((prev) => prev.filter((f) => f.id !== fileId));
      setIsDeleting(true);

      try {
        await deleteDocument(fileId);
        showToast('File deleted successfully', 'success');

        // ✅ Silently refresh from backend (no full loader)
        await fetchDocuments(false);
      } catch (error) {
        console.error('Error removing file:', error);
        showToast('Failed to delete file', 'error');

        // ✅ Rollback: Restore original files on error
        setUploadedFiles(originalFiles);
      } finally {
        setIsDeleting(false);
      }
    },
    [uploadedFiles, fetchDocuments],
  );

  const handleAddFormsClick = useCallback(() => {
    setShowFormContainer(true);
  }, []);

  const handleCloseFormContainer = useCallback(() => {
    setShowFormContainer(false);
    // Refresh forms after closing form container
    fetchForms(false);
    setAppointmentDataForm(null);
    setIsPreview(false);
  }, [fetchForms]);

  const handlePreview = useCallback(
    async (fileId: string) => {
      try {
        const previewUrl = await getDocumentPreviewUrl(fileId);
        const file = uploadedFiles.find((f) => f.id === fileId);
        if (file) {
          return {
            ...file,
            previewUrl,
          };
        }
        throw new Error('File not found');
      } catch (error) {
        console.error('Error getting preview URL:', error);
        showToast('Failed to load preview', 'error');
        throw error;
      }
    },
    [uploadedFiles],
  );

  const handleFormEdit = useCallback(
    async (formId: string) => {
      setIsInitialLoading(true);
      try {
        const formResult = await getFormByIdAppointment(
          appointment?.appointmentId,
          formId,
        );

        setAppointmentDataForm({
          ...formResult,
          formFields: formResult.formFields?.map((form) => {
            return {
              id: form?.fieldId,
              name: form?.fieldName,
              type: form?.fieldType,
              orderNo: 1,
              customListValues: form?.customListValues,
              value: form?.value,
              settings: form?.settings,
            };
          }),
        });
        setIsInitialLoading(false);
        setShowFormContainer(true);
      } catch (error) {
        console.log(error);
        setIsInitialLoading(false);
      }
    },
    [appointment?.appointmentId],
  );
  const handleFormDownload = useCallback(
    async (formId: string) => {
      try {
        // ❌ DO NOT enable blocking loader here
        // setIsInitialLoading(true);

        const formResult = await getFormByIdAppointment(
          appointment?.appointmentId,
          formId,
        );

        console.log('FORM RESPONSE FOR PDF:', formResult);

        // ✅ Must be called while browser still considers this a user action
        generateFormPdf(formResult);

        showToast('Form downloaded as PDF', 'success');
      } catch (error) {
        console.error('FORM DOWNLOAD FAILED:', error);
        showToast('Failed to download form', 'error');
      } finally {
        // ❌ optional – usually not needed at all for downloads
        setIsInitialLoading(false);
      }
    },
    [appointment?.appointmentId],
  );

  const handleFormDelete = useCallback(
    async (formId: string) => {
      if (!formId) return;

      const originalForms = [...forms];

      // Optimistic UI update
      setForms((prev) => prev.filter((f) => f.appointmentFormId !== formId));
      setIsDeleting(true);

      try {
        await deleteForm(
          appointment?.appointmentId || '',
          organizationId || '',
          formId,
        );

        showToast('Form deleted successfully', 'success');

        // Fetch latest forms silently
        await fetchForms(false);
      } catch (error) {
        console.error('Error deleting form:', error);
        showToast('Failed to delete form', 'error');

        // rollback UI
        setForms(originalForms);
      } finally {
        setIsDeleting(false);
      }
    },
    [forms, appointment?.appointmentId, organizationId, fetchForms],
  );

  const handleFormPreview = useCallback(
    async (formId: string) => {
      setIsInitialLoading(true);
      setIsPreview(true);
      try {
        const formResult = await getFormByIdAppointment(
          appointment?.appointmentId,
          formId,
        );

        setAppointmentDataForm({
          ...formResult,
          formFields: formResult.formFields?.map((form) => {
            return {
              id: form?.fieldId,
              name: form?.fieldName,
              type: form?.fieldType,
              orderNo: 1,
              customListValues: form?.customListValues,
              value: form?.value,
              settings: form?.settings,
            };
          }),
        });
        setIsInitialLoading(false);
        setShowFormContainer(true);
      } catch (error) {
        console.log(error);
        setIsInitialLoading(false);
      }
    },
    [appointment?.appointmentId],
  );

  return (
    <div className="flex flex-col h-full relative min-h-[485px]">
      {/* ============================
        MASK OVERLAY FOR INITIAL LOAD
       ============================ */}
      {isInitialLoading && (
        <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-50 pointer-events-auto">
          <div className="flex flex-col items-center gap-2">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-cpl-primary-blue border-t-transparent" />
            <span className="text-sm text-cpl-text-dark font-medium">
              Loading documents...
            </span>
          </div>
        </div>
      )}

      {/* ============================
        MAIN CONTENT (VISIBLE BEHIND MASK)
       ============================ */}
      <div
        className={`flex justify-center items-center h-full w-full overflow-y-auto ${isInitialLoading ? 'opacity-60 pointer-events-none' : ''}`}
      >
        {showFormContainer ? (
          <DocumentFormContainer
            onClose={handleCloseFormContainer}
            appointmentId={appointment?.appointmentId || ''}
            appointmentDataForm={appointmentDataForm}
            isPreview={isPreview}
            onFormEdit={handleFormEdit}
            onFormDownload={handleFormDownload}
          />
        ) : (
          <DocumentUploader
            files={uploadedFiles}
            forms={forms}
            isUploading={isUploading}
            isDeleting={isDeleting}
            disabled={isReadOnly}
            onFileSelect={handleFileUpload}
            onFileDownload={handleFileDownload}
            onFileRemove={handleFileRemove}
            onAddFormsClick={handleAddFormsClick}
            onPreview={handlePreview}
            onFormEdit={handleFormEdit}
            onFormDelete={handleFormDelete}
            onFormPreview={handleFormPreview}
            onFormDownload={handleFormDownload}
          />
        )}
      </div>
    </div>
  );
};

export default DocumentsTab;
