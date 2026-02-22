import { FC } from 'react';
import { Button } from '@/components/ui/button';
import {
  DocumentIcon,
  FileUploadDocumentIcon,
  PlusDocumentIcon,
} from '@nds/icon-library';

const ACCEPTED_FILE_TYPES = '.doc,.docx,.pdf,.png,.jpg,.jpeg,.xls,.xlsx,.pptx';

interface EmptyStateProps {
  onFileSelect: (files: FileList) => void;
  onAddFormsClick: () => void;
  isUploading: boolean;
  disabled?: boolean;
}

export const EmptyState: FC<EmptyStateProps> = ({
  onFileSelect,
  onAddFormsClick,
}) => {
  const handleFileChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ): void => {
    const files = event.target.files;
    if (files?.length > 0 && onFileSelect) {
      onFileSelect(files);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center py-8 text-center">
      <div className="flex items-center justify-center bg-cpl-form-icon-bg w-[72px] h-[72px] rounded-full">
        <DocumentIcon width={40} height={40} color='var(--color-cpl-text-medium-dark)' />
      </div>
      <h3 className="text-sm font-medium text-cpl-text-dark mt-4 mb-2">
        No documents yet
      </h3>
      <p className="text-xs text-cpl-text-medium-dark font-medium mb-4">
        Upload files or add forms to get started
      </p>
      <div className="flex gap-3">
        <input
          type="file"
          id="file-upload"
          multiple
          accept={ACCEPTED_FILE_TYPES}
          onChange={handleFileChange}
          className="hidden"
        />
        <label htmlFor="file-upload">
          <Button
            variant="default"
            className="flex items-center gap-2 text-xs font-semibold h-auto border-none"
            asChild
          >
            <span>
              <FileUploadDocumentIcon width={16} height={16} color='white' />
              <span>Upload Files</span>
            </span>
          </Button>
        </label>
        <Button
          type="button"
          variant="default"
          className="flex items-center gap-2 text-xs font-semibold h-auto border-none"
          onClick={onAddFormsClick}
        >
          <PlusDocumentIcon width={16} height={16} color='white' />
          Add Forms
        </Button>
      </div>
    </div>
  );
};
