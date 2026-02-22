import React, { useState } from 'react';
import {
  FileIcon,
  CrossIconDocumentIcon,
  PreviewIcon,
  EditPencilIcon,
  FileDownloadIcon,
} from '@nds/icon-library';
import { DocumentForm } from './types';
import { ConfirmDeleteDialog } from '@/pages/Calendar/components/AppointmentSummaryDialog/AppointmentSummaryConfirmDeleteDialog';

interface DocumentFormCardProps {
  form: DocumentForm;
  onEdit?: (formId: string) => void;
  onDelete?: (formId: string) => void;
  onPreview?: (formId: string) => void;
  onDownload?: (formId: string) => void;
  disabled?: boolean;
}

export const DocumentFormCard: React.FC<DocumentFormCardProps> = ({
  form,
  onEdit,
  onDelete,
  onPreview,
  onDownload,
  disabled = false,
}) => {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState<boolean>(false);

  const getStatusBadge = (status: string): JSX.Element => {
    const statusConfig = {
      Drafted: {
        bg: 'var(--color-cpl-status-draft-bg)',
        text: 'var(--color-cpl-status-draft-text)',
        border: 'var(--color-cpl-status-draft-border)',
        label: 'Drafted',
      },
      Deleted: {
        bg: 'var(--color-cpl-status-deleted-bg)',
        text: 'var(--color-cpl-status-deleted-text)',
        border: 'var(--color-cpl-status-deleted-border)',
        label: 'Deleted',
      },
      Submitted: {
        bg: 'var(--color-cpl-status-submitted-bg)',
        text: 'var(--color-cpl-status-submitted-text)',
        border: 'var(--color-cpl-status-submitted-border)',
        label: 'Submitted',
      },
    };

    const config =
      statusConfig[status as keyof typeof statusConfig] || statusConfig.Drafted;

    return (
      <span
        className="inline-flex items-center gap-1 font-medium"
        style={{
          backgroundColor: config.bg,
          color: config.text,
          borderRadius: '12px',
          borderWidth: '1px',
          borderColor: config.border,
          borderStyle: 'solid',
          paddingTop: '3px',
          paddingRight: '6px',
          paddingBottom: '3px',
          paddingLeft: '6px',
          fontSize: '11px',
          lineHeight: '100%',
          height: '17px',
          minWidth: '53px',
        }}
      >
        {/* Status Dot */}
        <span
          className="inline-block rounded-full"
          style={{
            width: '3px',
            height: '3px',
            backgroundColor: config.text,
          }}
        />
        {config.label}
      </span>
    );
  };

  const formatDate = (dateStr: string): string => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', {
        month: '2-digit',
        day: '2-digit',
        year: 'numeric',
      });
    } catch {
      return 'N/A';
    }
  };

  return (
    <div
      className="flex items-center justify-between border border-cpl-secondary-light-grey rounded bg-white hover:border-cpl-Secondary-grey-dark transition-colors"
      style={{
        height: '73px',
        padding: '16px',
        borderRadius: '4px',
        borderWidth: '1px',
      }}
    >
      {/* Left Section - Icon and Info */}
      <div className="flex items-center gap-3 flex-1 min-w-0">
        {/* File Icon Container */}
        <div
          className="flex-shrink-0 flex items-center justify-center bg-cpl-form-icon-bg"
          style={{
            width: '40px',
            height: '41px',
            borderRadius: '4px',
            padding: '8px',
          }}
        >
          <FileIcon width="24px" height="24px" />
        </div>

        {/* Form Info */}
        <div className="flex flex-col gap-1 min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h4
              className="font-semibold text-cpl-text-dark truncate"
              style={{
                fontSize: '14px',
                lineHeight: '1.2',
              }}
            >
              {form.formTitle}
            </h4>
            {getStatusBadge(form.status)}
          </div>

          <p
            className="text-cpl-text-medium-dark"
            style={{
              fontSize: '12px',
              lineHeight: '100%',
              marginTop: '4px',
            }}
          >
            Created by{' '}
            <span className="font-semibold text-cpl-text-dark">
              {form.createdBy || 'Unknown'}
            </span>{' '}
            on{' '}
            <span className="font-semibold text-cpl-text-dark">
              {formatDate(form.createdOnUtc)}
            </span>
          </p>
        </div>
      </div>

      {/* Right Section - Action Buttons */}
      {!disabled && (
        <div className="flex items-center gap-3 flex-shrink-0">
          {onPreview && ['Submitted', 'Deleted']?.includes(form?.status) && (
            <button
              type="button"
              onClick={() => onPreview(form.appointmentFormId)}
              className="hover:opacity-70 transition-opacity"
              title="Preview"
            >
              <PreviewIcon
                width="19px"
                height="19px"
                color="var(--color-cpl-text-medium-dark)"
              />
            </button>
          )}
          {onDownload && form.status === 'Submitted' && (
            <button
              type="button"
              onClick={() => onDownload(form.appointmentFormId)}
              className="hover:opacity-70 transition-opacity"
              title="Download"
            >
              <FileDownloadIcon width="16px" height="16px" />
            </button>
          )}
          {onEdit &&
            ['Drafted', 'Submitted', 'Deleted']?.includes(form?.status) && (
              <button
                type="button"
                onClick={() => onEdit(form.appointmentFormId)}
                className="hover:opacity-70 transition-opacity"
                title="Edit"
              >
                <EditPencilIcon
                  width="24px"
                  height="24px"
                  color="var(--color-cpl-text-medium-dark)"
                />
              </button>
            )}

          {onDelete && ['Drafted', 'Submitted']?.includes(form.status) && (
            <button
              type="button"
              onClick={() => {
                setIsDeleteDialogOpen(true);
              }}
              className="hover:opacity-70 transition-opacity"
              title="Delete"
            >
              <CrossIconDocumentIcon
                width="12px"
                height="12px"
                color="var(--color-cpl-text-medium-dark)"
              />
            </button>
          )}
        </div>
      )}
      <ConfirmDeleteDialog
        className="sm:max-w-[314px]"
        isOpen={isDeleteDialogOpen}
        message="Are you sure you want to delete this Form?"
        onConfirm={() => {
          onDelete(form.appointmentFormId);
        }}
        onClose={() => {
          setIsDeleteDialogOpen(false);
        }}
      />
    </div>
  );
};
