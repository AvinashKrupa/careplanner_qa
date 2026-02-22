import { Button } from '@/components/ui/button';
import { ArrowLeftIcon, CloseIcon } from '@nds/icon-library';
import { FC } from 'react';
import { recurringTypes } from '../../utils/recurringAppointments.utils';
import { Label } from '@radix-ui/react-label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { AlertCircle } from 'lucide-react';

interface ConfirmationBottomPanelProps {
  isOpen: boolean;
  onClose: () => void;
  message: string;
  backTitle: string;
  isRepeat?: boolean;
  handleOnClick?: () => void;
  buttonLabel?: string;
  selectedRecurringType?: string | null;
  setSelectedRecurringType?: (value: string) => void;
  setStatus?: (status: any) => void;
  status?: any;
  notes?: string;
  setNotes?: (notes: string) => void;
  statusOptions?: { value: string; label: string }[];
  errors?: { status?: string; notes?: string };
  statusType?: any[];
  isCancel?: boolean;
  needToKnow?: string[];
}

const ConfirmationBottomPanel: FC<ConfirmationBottomPanelProps> = ({
  isOpen,
  onClose,
  message,
  backTitle,
  isRepeat,
  handleOnClick,
  buttonLabel,
  selectedRecurringType,
  setSelectedRecurringType,
  status,
  setStatus,
  notes,
  setNotes,
  statusOptions,
  statusType,
  errors,
  isCancel,
  needToKnow = [],
}) => {
  return (
    <div>
      <div
        onClick={onClose}
        className={`absolute inset-0 z-50 bg-cpl-dialog-bg-grey transition-opacity duration-300 ${
          isOpen
            ? 'opacity-100 backdrop-blur-[1px]'
            : 'opacity-0 pointer-events-none'
        }`}
      />
      <div
        className={`absolute right-0 bottom-0 h-fit z-50 bg-white shadow-[1px_1px_14px_0px_#00000026] rounded-sm w-full transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <div className="bg-white w-full py-4 border-b border-gray-200 flex justify-between items-center px-3">
          <button
            className="flex items-center gap-2 cursor-pointer"
            onClick={onClose}
          >
            <ArrowLeftIcon
              color="var(--color-cpl-primary-greyish-blue)"
              height={32}
              width={32}
            />
            {backTitle}
          </button>
          <button className="cursor-pointer" onClick={onClose}>
            <CloseIcon
              color="var(--color-cpl-primary-greyish-blue)"
              height={'32px'}
              width={'32px'}
            />
          </button>
        </div>
        <div className="py-4 text-center">{message}</div>

        {isCancel && (
          <div className="rounded-[4px] p-4">
            <div className="mb-4">
              <Label
                htmlFor="appointmentStatus"
                className="mb-1 !text-xs !font-medium !text-cpl-text-medium-dark"
              >
                Appointment Status
                <span className="text-cpl-error-secondary">*</span>
              </Label>
              <Select
                value={status?.statusId || null}
                onValueChange={(v) => {
                  const foundedStatus = statusType?.find(
                    (status) => status.cancellation && status.statusId === v,
                  );

                  setStatus(foundedStatus || null);
                }}
              >
                <SelectTrigger
                  id="appointmentStatus"
                  aria-required="true"
                  className="bg-white rounded-[4px]"
                >
                  <SelectValue placeholder="" />
                </SelectTrigger>
                <SelectContent className="max-h-[300px]">
                  {statusOptions?.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label
                htmlFor="notes"
                className="mb-1 !text-xs !font-medium !text-cpl-text-medium-dark"
              >
                Notes
                {status?.noterequired && (
                  <span className="text-cpl-error-secondary">*</span>
                )}
              </Label>
              <Textarea
                id="notes"
                placeholder=""
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="bg-white"
              />
              {errors?.notes && (
                <p className="mt-1 text-xs text-cpl-error-secondary">
                  {errors?.notes}
                </p>
              )}
            </div>
          </div>
        )}

        {isRepeat && (
          <div className="p-6 pt-0 flex flex-col gap-3">
            {recurringTypes.map((type, ind: number) => {
              return (
                <Label
                  htmlFor={type.value}
                  className={`flex items-center gap-2 cursor-pointer !w-fit`}
                  key={type.value + ind}
                >
                  <input
                    type="radio"
                    id={type.value}
                    value={type.value}
                    checked={type.value === selectedRecurringType}
                    onChange={() => {
                      setSelectedRecurringType &&
                        setSelectedRecurringType(type.value);
                    }}
                    className={`h-4 w-4 accent-cpl-primary-blue ring-cpl-primary-blue focus:ring-cpl-secondary-light-blue hover:ring-cpl-secondary-light-blue`}
                  />
                  <span
                    className={`${type.value === selectedRecurringType ? 'text-cpl-secondary-light-blue' : 'text-cpl-text-medium-dark'} hover:text-cpl-secondary-light-blue`}
                  >
                    {type.label}
                  </span>
                </Label>
              );
            })}
          </div>
        )}
        {needToKnow.length > 0 && (
          <div className="rounded mx-4 border border-[#E9B96E] bg-[#FFF7E8] px-2 py-3 text-[13px] text-[#5E3B00] flex flex-col gap-2">
            <div className="flex items-center gap-2 font-semibold">
              <AlertCircle className="h-4 w-4 text-[#E9B96E]" />
              <span>Need to know</span>
            </div>

            <ul className="list-disc pl-5 space-y-1">
              {needToKnow.map((line) => (
                <li>{line}</li>
              ))}
            </ul>
          </div>
        )}

        {buttonLabel ? (
          <div className="bg-white w-full flex justify-center py-4 border-t border-gray-200">
            <Button onClick={() => handleOnClick?.()}>{buttonLabel}</Button>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default ConfirmationBottomPanel;
