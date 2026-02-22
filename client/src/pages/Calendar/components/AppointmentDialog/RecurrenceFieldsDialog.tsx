import { CloseIcon } from '@nds/icon-library';
import RecurrenceFields from './RecurrenceFields';

export interface RecurrenceFieldsDialogProps {
  isOpen: boolean;
  handleDialogClose: () => void;
  title: string;
  dialogId: string;
  handleRecurringDone?: () => void;
  isEdit?: boolean;
  handleRemovingRrule?: () => void;
}

function RecurrenceFieldsDialog({
  isOpen,
  handleDialogClose,
  title,
  handleRecurringDone,
  isEdit,
  handleRemovingRrule,
}: RecurrenceFieldsDialogProps): JSX.Element | null {
  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-transparent z-[99998]"
        onClick={handleDialogClose}
      />
      <div className="absolute left-[80px] top-1/2 -translate-y-1/2  w-5 h-5 bg-white rotate-45 shadow-[0_0px_15px_0px_rgba(0,0,0,0.2)] z-[99999]" />
      <div className="absolute left-[87px] top-1/2 -translate-y-1/2  w-2 h-7 rounded bg-white z-[999999]" />

      <div
        className={`absolute left-[90px] -top-[50px] bg-white rounded-[4px] shadow-[0px_0px_6px_0px_#00000026] min-w-[267px] max-w-[330px] max-h-screen h-fit overflow-y-auto
      transition-all duration-300 ease-in-out z-[99999]
      ${isOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}
      `}
      >
        <div className="flex flex-row items-center justify-between p-2">
          <h3 className="text-lg font-bold text-cpl-primary-dark-greyish-blue">
            {title}
          </h3>
          <button
            className=""
            type="button"
            onClick={handleDialogClose}
            aria-label="Close"
          >
            <CloseIcon
              color="var(--color-cpl-primary-greyish-blue)"
              height={'32px'}
              width={'32px'}
            />
          </button>
        </div>
        <RecurrenceFields
          handleRecurringDone={handleRecurringDone}
          isEdit={isEdit}
          handleRemovingRrule={handleRemovingRrule}
        />
      </div>
    </>
  );
}

export default RecurrenceFieldsDialog;
