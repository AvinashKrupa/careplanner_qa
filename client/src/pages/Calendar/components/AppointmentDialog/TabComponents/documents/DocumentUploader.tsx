import { FileUploadList } from './FileUploadList';
import { EmptyState } from './EmptyState';
import { UploadedFile } from './DocumentsTab';
import { DocumentForm } from './documentForms/types';

interface DocumentUploaderProps {
  files: UploadedFile[];
  forms: DocumentForm[];
  isUploading: boolean;
  isDeleting?: boolean;
  disabled?: boolean;
  onFileSelect: (files: FileList) => void;
  onFileDownload: (fileId: string) => void;
  onFileRemove: (fileId: string) => void;
  onAddFormsClick: () => void;
  onPreview?: (
    fileId: string,
  ) => Promise<UploadedFile & { previewUrl: string }>;
  onFormEdit: (formId: string) => void;
  onFormDelete: (formId: string) => void;
  onFormPreview: (formId: string) => void;
  onFormDownload: (formId: string) => void;
}

export const DocumentUploader = ({
  files,
  forms,
  isUploading,
  isDeleting = false,
  disabled,
  onFileSelect,
  onFileDownload,
  onFileRemove,
  onAddFormsClick,
  onPreview,
  onFormEdit,
  onFormDelete,
  onFormPreview,
  onFormDownload,
}: DocumentUploaderProps): JSX.Element => {
  return (
    <div className="w-full h-full">
      {files.length === 0 && forms.length === 0 ? (
        <EmptyState
          onFileSelect={onFileSelect}
          isUploading={isUploading}
          disabled={disabled}
          onAddFormsClick={onAddFormsClick}
        />
      ) : (
        <FileUploadList
          files={files}
          forms={forms}
          onFileSelect={onFileSelect}
          onFileDownload={onFileDownload}
          onFileRemove={disabled ? undefined : onFileRemove}
          isUploading={isUploading}
          isDeleting={isDeleting}
          disabled={disabled}
          onAddFormsClick={onAddFormsClick}
          onPreview={onPreview}
          onFormEdit={onFormEdit}
          onFormDelete={onFormDelete}
          onFormPreview={onFormPreview}
          onFormDownload={onFormDownload}
        />
      )}
    </div>
  );
};
