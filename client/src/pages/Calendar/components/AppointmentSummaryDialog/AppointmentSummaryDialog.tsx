/* eslint-disable max-lines-per-function */
import { ReactElement, useContext, useMemo, useState, useEffect } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  ServiceIcon,
  PencilSimpleIcon,
  DownIcon,
  DriveIcon,
  NonServiceIcon,
  DeleteAllAppointmentTypeIcon,
  BreakTimeIcon,
} from '@nds/icon-library';
import CancelCalenarIcon from '@/icons/CancelCalendarIcon';
import { AppointmentSummaryDialogProps } from '../../appointmentTypes';
import AppointmentTypewiseSummaryRenderer from './appointmentTypewiseSummary/AppointmentTypewiseSummaryRenderer';
import UnavailableIcon from '@/icons/UnavailableIcon';
import { Label } from '@/components/ui/label';
import { CRMContext } from '../../contextProvider/CrmProvider';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useAppointmentCancel } from '@/hooks/useAppointmentCancel';
import { EditRType } from '../Scheduler/types';
import EditRecurringAppointment from '../AppointmentDialog/EditRecurrencesDialog';
import { ConfirmDeleteDialog } from './AppointmentSummaryConfirmDeleteDialog';
import { IStatusType } from '../User/types';
import { toLocal } from '@/utils/dateUtils';
import {
  PermissionLevel,
  usePermissions,
} from '../../contextProvider/PermissionProvider';
import { Permissions } from '@/lib/permissions';
import NeedToKnowSection from '../NeedToKnow/NeedToKnowSection';

const AppointmentSummaryDialog = ({
  isOpen,
  onClose,
  appointment,
  onDelete,
  onEdit,
}: AppointmentSummaryDialogProps): ReactElement | null => {
  const [isCancel, setIsCancel] = useState<boolean>(false);
  const [status, setStatus] = useState<IStatusType>(null);
  const [notes, setNotes] = useState<string>(appointment?.notes || '');
  const [errors, setErrors] = useState<{ status?: string; notes?: string }>({});
  const [selectedRecurringType, setSelectedRecurringType] =
    useState<EditRType>(null);
  const [isRecurrenceDialogOpen, setIsRecurrenceDialogOpen] =
    useState<boolean>(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState<boolean>(false);

  const { isFullAccess, isViewOnly, isNoAccess } = usePermissions();

  const deletePermissionLevel = useMemo(() => {
    if (!appointment) return PermissionLevel.NO_ACCESS;

    const userId = sessionStorage.getItem('userId') || '';
    const isOwnAppointment = appointment?.staffIds?.includes(userId);

    const permissionKey = isOwnAppointment
      ? Permissions.DELETE_APPOINTMENT
      : Permissions.OTHER_DELETE_APPOINTMENT;

    if (isNoAccess(permissionKey)) return PermissionLevel.NO_ACCESS;
    if (isFullAccess(permissionKey)) return PermissionLevel.FULL_ACCESS;
    if (isViewOnly(permissionKey)) return PermissionLevel.VIEW_ONLY;

    return PermissionLevel.NO_ACCESS;
  }, [appointment, isNoAccess, isFullAccess, isViewOnly]);

  useEffect(() => {
    if (isOpen && appointment) {
      setIsCancel(false);
      setStatus(null);
      setNotes(appointment?.notes || '');
      setErrors({});
      setSelectedRecurringType(null);
      setIsRecurrenceDialogOpen(false);
      setShowConfirmDialog(false);
    }
  }, [isOpen, appointment?.appointmentId]);

  const needToKnowMessages = useMemo(() => {
    if (!status) return [];

    const messages: string[] = [];

    if (status.isbillable === false) {
      messages.push(
        'The selected status is non-billable. Billing minutes updated to 0.',
      );
    }

    if (status.payable === false) {
      messages.push(
        'The selected status is non-payable. Earning Code is updated to No pay.',
      );
    }

    return messages;
  }, [status]);

  const handleCancel = useAppointmentCancel({
    mode: 'edit',
    appointment,
    selectedRecurringType,
    handleDialogClose: onClose,
  });

  const { statusType } = useContext(CRMContext);

  const statusOptions = useMemo(
    () =>
      statusType
        .filter((status) =>
          isCancel ? status.cancellation : !status.cancellation,
        )
        .map((status) => ({
          value: status.statusId,
          label: status.statusName,
        })),
    [statusType, isCancel],
  );

  const validateCancel = (): boolean => {
    const newErrors: typeof errors = {};

    if (!status) {
      newErrors.status = 'Please select appointment status';
    }
    if (status?.noterequired && !notes?.length) {
      newErrors.notes = 'Notes required for this cancellation status.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const disabledCancelAppointmentButton = (): boolean => {
    return (
      (status?.noterequired && !notes?.length) ||
      !status?.statusId?.length ||
      false
    );
  };

  if (!isOpen || !appointment) return null;

  return (
    <Dialog
      open={isOpen}
      onOpenChange={() => {
        setIsCancel(false);
        setStatus(null);
        setNotes(appointment?.notes || '');
        setErrors({});
        setSelectedRecurringType(null);
        setIsRecurrenceDialogOpen(false);
        setShowConfirmDialog(false);
        onClose();
      }}
    >
      <DialogContent
        className="sm:max-w-[519px] rounded-[4px] p-0 gap-0"
        closeButtonClassName={'top-[10px] right-[9px]'}
      >
        <div className="flex gap-2 p-3">
          {appointment.appointmentType ? (
            <div
              className={`rounded-[50px] min-w-[60px] text-sm font-medium  ${appointment.appointmentType === 'Drive Time' ? 'bg-cpl-drive-time-stroke text-black' : appointment.appointmentType === 'Break Time' ? 'bg-cpl-break-time-border' : appointment?.appointmentType === 'Unavailable' ? 'bg-cpl-secondary-grey-mediem' : 'bg-cpl-primary-blue text-white'} py-[2.5px] px-[13.5px] flex items-center justify-center`}
            >
              {appointment.appointmentType}
            </div>
          ) : null}
          {appointment?.appointmentmetadataid && (
            <div className="rounded-[10px] text-white text-sm font-medium bg-[#B3217E] py-1 px-2 flex items-center">
              Recurring
            </div>
          )}
        </div>
        <div className="grid gap-4 p-4 border-t-2">
          <div className="grid grid-cols-[auto_1fr] gap-2 items-center">
            {appointment?.appointmentType === 'Drive Time' ? (
              <DriveIcon
                width={24}
                height={24}
                color="var(--color-cpl-primary-dark-greyish-blue)"
              />
            ) : appointment?.appointmentType === 'Break Time' ? (
              <BreakTimeIcon
                width={24}
                height={24}
                color="var(--color-cpl-primary-dark-greyish-blue)"
              />
            ) : appointment?.appointmentType === 'Service' ? (
              <ServiceIcon width={26} height={23} color="var(--foreground)" />
            ) : appointment?.appointmentType === 'Non-Service' ? (
              <NonServiceIcon
                width={24}
                height={24}
                color="var(--color-cpl-primary-dark-greyish-blue)"
              />
            ) : appointment?.appointmentType === 'Unavailable' ? (
              <UnavailableIcon
                width={26}
                height={23}
                color="var(--foreground)"
              />
            ) : (
              <ServiceIcon width={26} height={23} color="var(--foreground)" />
            )}
            <p
              className="font-bold text-lg leading-tight text-cpl-primary-dark-greyish-blue truncate max-w-full"
              title={appointment.title}
            >
              {appointment.title}
            </p>
          </div>
          <AppointmentTypewiseSummaryRenderer appointment={appointment} />
          {isCancel ? (
            <div className="rounded-[4px] bg-cpl-light-blue-bg-color p-4">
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
                    setErrors((prev) => ({ ...prev, status: undefined }));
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
                    {statusOptions.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.status && (
                  <p className="mt-1 text-xs text-cpl-error-secondary">
                    {errors.status}
                  </p>
                )}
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
              <div className="mt-4">
                {/* Need to know */}
                <NeedToKnowSection messages={needToKnowMessages} />
              </div>
            </div>
          ) : null}
        </div>
        <div className="flex justify-between border-0 border-t-2 p-3">
          {isCancel ? (
            <div className="w-full flex items-center justify-center gap-4">
              <Button
                variant="outline"
                onClick={() => {
                  setIsCancel(false);
                  setStatus(null);
                  setNotes(appointment?.notes || '');
                  setErrors({});
                }}
                className="text-xs font-medium text-cpl-primary-greyish-blue"
              >
                Back
              </Button>

              <Button
                variant="default"
                onClick={() => {
                  if (!validateCancel()) return;
                  if (!!appointment?.appointmentmetadataid) {
                    setIsRecurrenceDialogOpen(true);
                  } else {
                    setShowConfirmDialog(true);
                  }
                }}
                className="text-xs font-semibold"
                disabled={disabledCancelAppointmentButton()}
              >
                Cancel Appointment
              </Button>
            </div>
          ) : (
            <>
              <Button
                className="flex items-center gap-1 text-cpl-error-secondary px-4 bg-transparent  hover:text-cpl-error-secondary"
                variant="ghost"
                onClick={() => {
                  setIsCancel(true);
                }}
                disabled={appointment?.isCancel}
              >
                <CancelCalenarIcon height={12} width={12} />
                Cancel
              </Button>
              <div className="flex justify-center gap-4 pl-2">
                {deletePermissionLevel === PermissionLevel.FULL_ACCESS && (
                  <Button
                    onClick={onDelete}
                    className="flex items-center gap-1 border bg-transparent border-cpl-error-secondary text-cpl-error-secondary px-4 py-1 rounded hover:bg-red-50"
                  >
                    <DeleteAllAppointmentTypeIcon
                      height={16}
                      width={16}
                      color="var(--cpl-error-secondary)"
                    />
                    Delete
                    {!!appointment?.appointmentmetadataid && (
                      <DownIcon
                        color="var(--cpl-error-secondary)"
                        width={10}
                        height={10}
                      />
                    )}
                  </Button>
                )}
                <Button
                  className="flex items-center gap-1 bg-gray-800 text-white px-4 py-1 rounded hover:bg-gray-700"
                  onClick={() => onEdit && onEdit(appointment)}
                >
                  <PencilSimpleIcon width={16} height={16} color="white" />
                  Edit
                </Button>
              </div>
            </>
          )}
        </div>
        <EditRecurringAppointment
          isOpen={isRecurrenceDialogOpen}
          selectedRecurringType={selectedRecurringType}
          buttonTitle={'Cancel Appointment'}
          onClose={() => {
            setIsRecurrenceDialogOpen(false);
            setSelectedRecurringType(null);
          }}
          handleOnClick={(value) => setSelectedRecurringType(value)}
          title={`Cancel Recurring Appointment`}
          handleSubmitClick={async () => {
            if (isCancel) {
              handleCancel({
                ...appointment,
                startDateTime: toLocal(new Date(appointment?.startDateTime)),
                endDateTime: toLocal(new Date(appointment?.endDateTime)),
                status: status.statusId,
                notes: notes,
              }).then(() => {
                setIsCancel(false);
              });
              setIsRecurrenceDialogOpen(false);
            }
          }}
          isRecurrenceChanged={false}
        />
      </DialogContent>
      <ConfirmDeleteDialog
        isOpen={showConfirmDialog}
        onBack={() => setShowConfirmDialog(false)}
        onConfirm={() => {
          handleCancel({
            ...appointment,
            startDateTime: toLocal(new Date(appointment?.startDateTime)),
            endDateTime: toLocal(new Date(appointment?.endDateTime)),
            status: status.statusId,
            notes: notes,
          }).then(() => {
            setIsCancel(false);
          });
          setShowConfirmDialog(false);
          onClose();
        }}
        title="Confirm Cancellation"
        onClose={() => {
          setShowConfirmDialog(false);
        }}
        message={'Are you sure you want to cancel this appointment?'}
        buttonLabel="Cancel Appointment"
      />
    </Dialog>
  );
};

export default AppointmentSummaryDialog;
