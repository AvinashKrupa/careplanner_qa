import { FC, useState } from 'react';
import { UploadedFile } from './DocumentsTab';
import { DocumentFormCard } from './documentForms/DocumentFormCard';
import { Button } from '@/components/ui/button';
import {
  FileIcon,
  FileUploadDocumentIcon,
  PlusDocumentIcon,
  PreviewIcon,
  CrossIconDocumentIcon,
  FileDownloadIcon,
  ArrowLeftDocumentIcon,
  NoDocumentPreviewIcon,
} from '@nds/icon-library';
import PDFPreview from '../documents/documentFiles/PDFPreview';
import DocxPreview from '../documents/documentFiles/DocxPreview';
import { DocumentForm } from './documentForms/types';
import DocPreview from '../documents/documentFiles/DocPreview';

const ACCEPTED_FILE_TYPES = '.doc,.docx,.pdf,.png,.jpg,.jpeg,.xls,.xlsx,.pptx';

interface FileUploadListProps {
  files: UploadedFile[];
  forms: DocumentForm[];
  onFileSelect: (files: FileList) => void;
  onFileDownload: (fileId: string) => void;
  onFileRemove?: (fileId: string) => void;
  onPreview: (fileId: string) => Promise<UploadedFile & { previewUrl: string }>;
  isUploading: boolean;
  isDeleting?: boolean;
  disabled?: boolean;
  onAddFormsClick: () => void;
  onFormEdit: (formId: string) => void;
  onFormDelete: (formId: string) => void;
  onFormPreview: (formId: string) => void;
  onFormDownload?: (formId: string) => void;
}

export const FileUploadList: FC<FileUploadListProps> = ({
  files,
  forms,
  onFileSelect,
  onFileDownload,
  onFileRemove,
  isUploading,
  isDeleting = false,
  disabled,
  onAddFormsClick,
  onPreview,
  onFormEdit,
  onFormDelete,
  onFormPreview,
  onFormDownload,
}) => {
  const [previewFile, setPreviewFile] = useState<
    (UploadedFile & { previewUrl: string }) | null
  >(null);

  const totalCount = files.length + forms.length;
  const fileCount = files.length;
  const formCount = forms.length;

  const handlePreviewClick = async (file: UploadedFile): Promise<void> => {
    try {
      if (previewFile?.id === file.id) {
        setPreviewFile(null);
        return;
      }
      const fileWithPreview = await onPreview(file.id);
      setPreviewFile(fileWithPreview);
    } catch (error) {
      console.error('Preview failed:', error);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <HeaderSection
        previewFile={previewFile}
        totalCount={totalCount}
        fileCount={fileCount}
        formCount={formCount}
        onFileSelect={onFileSelect}
        onFileDownload={onFileDownload}
        isUploading={isUploading}
        disabled={disabled}
        setPreviewFile={setPreviewFile}
        onAddFormsClick={onAddFormsClick}
      />

      <div className="flex w-full border-b" />

      {/* Content area */}
      <div className="flex-1 relative">
        {/* Masking spinner */}
        {(isUploading || isDeleting) && (
          <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-50 pointer-events-auto">
            <div className="flex flex-col items-center gap-2">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-cpl-primary-blue border-t-transparent" />
              <span className="text-sm text-cpl-text-dark font-medium">
                Processing...
              </span>
            </div>
          </div>
        )}

        {/* Content */}
        {previewFile ? (
          <PreviewSection previewFile={previewFile} />
        ) : (
          <DocumentListSection
            files={files}
            forms={forms}
            fileCount={fileCount}
            formCount={formCount}
            disabled={disabled}
            isUploading={isUploading}
            onFileRemove={onFileRemove}
            onPreview={handlePreviewClick}
            onFormEdit={onFormEdit}
            onFormDelete={onFormDelete}
            onFormPreview={onFormPreview}
            onFormDownload={onFormDownload}
          />
        )}
      </div>
    </div>
  );
};

// 🧩 HEADER SECTION (Top bar)
interface HeaderProps {
  previewFile: (UploadedFile & { previewUrl: string }) | null;
  totalCount: number;
  fileCount: number;
  formCount: number;
  onFileSelect: (files: FileList) => void;
  onFileDownload: (fileId: string) => void;
  isUploading: boolean;
  disabled?: boolean;
  setPreviewFile: React.Dispatch<
    React.SetStateAction<(UploadedFile & { previewUrl: string }) | null>
  >;
  onAddFormsClick: () => void;
}

const HeaderSection: FC<HeaderProps> = ({
  previewFile,
  totalCount,
  onFileSelect,
  onFileDownload,
  isUploading,
  disabled,
  setPreviewFile,
  onAddFormsClick,
}) => (
  <div className="flex items-center justify-between border-gray-200 p-2">
    <div className="flex items-center gap-2">
      {previewFile && (
        <button
          type="button"
          onClick={() => setPreviewFile(null)}
          className="flex items-center justify-center bg-transparent border-none cursor-pointer hover:opacity-70 !px-2"
        >
          <ArrowLeftDocumentIcon
            width="24"
            height="24"
            color="var(--color-cpl-stone)"
          />
        </button>
      )}
      <h3
        className="font-semibold"
        style={{
          fontSize: '17px',
          lineHeight: '100%',
          letterSpacing: '0px',
        }}
      >
        {previewFile
          ? previewFile.name
          : `${totalCount} ${
              totalCount === 1 ? 'Document' : 'Documents'
            } Total`}
      </h3>
    </div>

    <div className="flex gap-2">
      <input
        type="file"
        id="file-upload-list"
        multiple
        accept={ACCEPTED_FILE_TYPES}
        onChange={(e) => e.target.files && onFileSelect(e.target.files)}
        className="hidden"
        disabled={disabled || isUploading}
      />

      {previewFile ? (
        <Button
          type="button"
          variant="outline"
          disabled={isUploading}
          onClick={() => onFileDownload(previewFile.id)}
          className="group flex items-center gap-2 border-cpl-primary-greyish-blue text-cpl-primary-greyish-blue font-semibold text-xs rounded hover:bg-cpl-primary-greyish-blue hover:text-white mr-2 w-[98px] h-[28px] py-1.5 px-2 border"
        >
          <span className="text-cpl-primary-greyish-blue group-hover:text-white flex items-center">
            <FileDownloadIcon width="16" height="16" />
          </span>
          Download
        </Button>
      ) : (
        <>
          <label htmlFor="file-upload-list">
            <Button
              type="button"
              variant="default"
              disabled={disabled || isUploading}
              className="gap-2"
              asChild
            >
              <span>
                {isUploading ? (
                  <>
                    <span className="inline-block h-4 w-4">
                      <FileUploadDocumentIcon width="16px" height="16px" />
                    </span>
                    Uploading...
                  </>
                ) : (
                  <>
                    <FileUploadDocumentIcon width="16px" height="16px" />
                    Upload Files
                  </>
                )}
              </span>
            </Button>
          </label>
          <Button
            type="button"
            disabled={disabled || isUploading}
            onClick={onAddFormsClick}
          >
            <PlusDocumentIcon width="16px" height="16px" />
            Add Forms
          </Button>
        </>
      )}
    </div>
  </div>
);

// 🧩 PREVIEW SECTION (Middle content)
const PreviewSection: FC<{
  previewFile: UploadedFile & { previewUrl: string };
}> = ({ previewFile }) => {
  const extension = previewFile.name.split('.').pop()?.toLowerCase();
  const isImage = ['png', 'jpg', 'jpeg'].includes(extension || '');
  const isPdf = extension === 'pdf';
  const isDocx = extension === 'docx';
  const isDoc = extension === 'doc';

  return (
    <div className="h-full w-full flex justify-center p-4">
      <div
        className="w-full h-full max-w-[750px] max-h-[453px] rounded-[4px] shadow-sm overflow-hidden border border-cpl-secondary-light-grey bg-white"
        role="region"
        aria-label="Document preview"
        style={{ aspectRatio: '750 / 453' }}
      >
        {isImage ? (
          <div className="w-full h-full p-4 flex items-center justify-center">
            <img
              src={previewFile.previewUrl}
              alt={previewFile.name}
              className="max-w-full max-h-full object-contain"
              loading="lazy"
            />
          </div>
        ) : isPdf ? (
          <PDFPreview
            url={previewFile.previewUrl}
            fileName={previewFile.name}
          />
        ) : isDocx ? (
          <DocxPreview
            url={previewFile.previewUrl}
            fileName={previewFile.name}
          />
        ) : isDoc ? (
          <DocPreview url={previewFile.previewUrl} />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center space-y-3 p-8">
            {/* Centered icon */}
            <div
              className="flex items-center justify-center bg-[#E9ECEF]"
              style={{
                width: '59px',
                height: '59px',
                borderRadius: '56px',
                padding: '8px',
                opacity: 1,
              }}
            >
              <NoDocumentPreviewIcon
                width="31.47px"
                height="32.7px"
                color="#AAAAAA"
              />
            </div>
            <p
              style={{
                fontWeight: 500,
                fontSize: '14px',
                lineHeight: '100%',
                letterSpacing: '0px',
                textAlign: 'center',
                verticalAlign: 'middle',
              }}
            >
              Preview not available for the selected file type.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

// Document List Section (Files + Forms)
interface DocumentListProps {
  files: UploadedFile[];
  forms: DocumentForm[];
  fileCount: number;
  formCount: number;
  disabled?: boolean;
  isUploading: boolean;
  onFileRemove?: (fileId: string) => void;
  onPreview: (file: UploadedFile) => void;
  onFormEdit: (formId: string) => void;
  onFormDelete: (formId: string) => void;
  onFormPreview: (formId: string) => void;
  onFormDownload?: (formId: string) => void;
}

const DocumentListSection: FC<DocumentListProps> = ({
  files,
  forms,
  fileCount,
  formCount,
  disabled,
  isUploading,
  onFileRemove,
  onPreview,
  onFormEdit,
  onFormDelete,
  onFormPreview,
  onFormDownload,
}) => (
  <div className="flex flex-col gap-4 p-2 overflow-y-auto">
    {/* Files Section */}
    {fileCount > 0 && (
      <div className="flex flex-col gap-2">
        <h4
          className="font-semibold text-cpl-text-dark"
          style={{ fontSize: '14px', lineHeight: '100%' }}
        >
          {fileCount} {fileCount === 1 ? 'File' : 'Files'}
        </h4>
        <div className="space-y-2 flex gap-2 flex-wrap w-full">
          {files.map((file) => (
            <div
              key={file.id}
              className="flex items-center gap-4 p-2 rounded border-cpl-secondary-light-grey border-1 h-[40px]"
            >
              <div
                className="flex items-center gap-2 flex-1 cursor-pointer"
                onClick={() => onPreview(file)}
              >
                <FileIcon width="24px" height="24px" />
                <div className="min-w-0 mr-1">
                  <p
                    className="font-semibold text-gray-900 truncate"
                    style={{
                      fontSize: '14px',
                      lineHeight: '1.2',
                      letterSpacing: '0px',
                    }}
                  >
                    {file.name}
                  </p>
                </div>
              </div>
              {onFileRemove && !disabled && (
                <div className="flex items-center gap-4 w-full h-full">
                  <button
                    type="button"
                    onClick={() => onPreview(file)}
                    className="h-full w-full"
                    disabled={isUploading}
                    title="Preview"
                  >
                    <PreviewIcon
                      width="19px"
                      height="19px"
                      color="var(--color-cpl-text-medium-dark)"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => onFileRemove(file.id)}
                    className="h-full w-full"
                    disabled={isUploading}
                    title="Remove"
                  >
                    <CrossIconDocumentIcon
                      width="12px"
                      height="12px"
                      color="var(--color-cpl-text-medium-dark)"
                    />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    )}

    {/* Forms Section */}
    {formCount > 0 && (
      <div className="flex flex-col gap-2">
        <h4
          className="font-semibold text-cpl-text-dark"
          style={{ fontSize: '14px', lineHeight: '100%' }}
        >
          {formCount} {formCount === 1 ? 'Form' : 'Forms'}
        </h4>
        <div className="flex flex-col gap-2">
          {forms.map((form) => (
            <DocumentFormCard
              key={form.appointmentFormId}
              form={form}
              onEdit={onFormEdit}
              onDelete={onFormDelete}
              onPreview={onFormPreview}
              onDownload={
                form.status === 'Submitted' ? onFormDownload : undefined
              }
              disabled={disabled}
            />
          ))}
        </div>
      </div>
    )}
  </div>
);
