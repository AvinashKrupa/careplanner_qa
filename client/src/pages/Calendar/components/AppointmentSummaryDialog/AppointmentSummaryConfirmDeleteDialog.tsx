import { FC } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ArrowLeftIcon, CloseIcon } from '@nds/icon-library';

interface ConfirmDeleteDialogProps {
  isOpen: boolean;
  onBack?: () => void;
  onConfirm: () => void;
  onCancel?: () => void;
  title?: string;
  message?: string;
  onClose?: () => void;
  buttonLabel?: string;
  cancelLabel?: string;
  hideCancel?: boolean;
  className?: string;
}

export const ConfirmDeleteDialog: FC<ConfirmDeleteDialogProps> = ({
  isOpen,
  onBack,
  onConfirm,
  onCancel,
  title = 'Confirm Delete',
  message = 'Are you sure you want to delete?',
  onClose,
  buttonLabel = 'Delete',
  cancelLabel = 'Cancel',
  hideCancel = true,
  className,
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className={`sm:max-w-[425px] border-none p-0 rounded-[4px] ${className}`}
        showClose={false}
      >
        <DialogHeader className="flex items-center justify-between flex-row gap-2 border-b border-cpl-secondary-light-grey px-4 py-2">
          {onBack ? (
            <button
              className="flex items-center gap-2"
              onClick={() => {
                onBack();
              }}
            >
              <ArrowLeftIcon color="var(--color-cpl-primary-greyish-blue)" />
              <DialogTitle className="text-lg font-bold text-cpl-primary-dark-greyish-blue leading-0">
                {title}
              </DialogTitle>
            </button>
          ) : (
            <DialogTitle className="text-lg font-bold text-cpl-primary-dark-greyish-blue leading-0 py-3">
              {title}
            </DialogTitle>
          )}
          <button onClick={onClose}>
            <CloseIcon
              color="var(--color-cpl-primary-greyish-blue)"
              width="32px"
              height="32px"
            />
          </button>
        </DialogHeader>
        <p className="px-4 w-full text-cpl-primary-greyish-blue font-medium text-sm text-center">
          {message}
        </p>
        <div className="flex justify-center gap-2 px-4 py-3 border-t border-cpl-secondary-light-grey bg-cpl-secondary-grey-light">
          {!hideCancel && (
            <Button
              variant="outline"
              onClick={onCancel}
              className="px-[30px] py-3 h-[42px] text-sm rounded font-semibold bg-cpl-secondary-grey-light"
            >
              {cancelLabel}
            </Button>
          )}
          <Button
            onClick={onConfirm}
            className="flex items-center gap-1 text-sm font-semibold border px-[30px] py-3 h-[42px] rounded"
          >
            {buttonLabel}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
