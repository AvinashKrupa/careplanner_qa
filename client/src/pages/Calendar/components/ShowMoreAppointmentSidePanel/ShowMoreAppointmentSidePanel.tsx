import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type FC,
} from 'react';
import type { CalendarAppointment } from '../../eventTypes';
import EventMiniCard from '../Scheduler/Events/EventMiniCard';
import { formatFullDate } from '../../utils/calendar.utils';
import { CloseIcon, SearchIcon, TrashSimpleIcon } from '@nds/icon-library';
import AppointmentSidePanel from '../AppointmentSidePanel/AppointmentSidePanel';
import ConfirmationBottomPanel from '../AppointmentSidePanel/ConfirmationBottomPanel';
import { AppointmentsContext } from '../../contextProvider/AppointmentContextProvider';
import CancelCalenarIcon from '@/icons/CancelCalendarIcon';
import { toLocal } from '@/utils/dateUtils';
import EditIcon from '@/icons/EditIcon';
import { recurringTypes } from '../../utils/recurringAppointments.utils';
import { TimePicker } from '@/components/common/TimePicker';
import AppointmentDialogController from '../AppointmentSummaryDialog/AppointmentDialogController';
import { useAppointmentCancel } from '@/hooks/useAppointmentCancel';
import { CRMContext } from '../../contextProvider/CrmProvider';
import {
  usePermissions,
  PermissionLevel,
} from '../../contextProvider/PermissionProvider';
import { Permissions } from '@/lib/permissions';

interface ShowMoreAppointmentSidePanelProps {
  isOpen: boolean;
  onClose: () => void;
  appointments: CalendarAppointment[] | null;
  onEdit?: (appointment: CalendarAppointment) => void;
  allAppointment?: CalendarAppointment[] | null;
  currentView?: string;
}

export const ShowMoreAppointmentSidePanel: FC<
  ShowMoreAppointmentSidePanelProps
> = ({
  isOpen,
  onClose,
  appointments,
  onEdit,
  allAppointment,
  currentView,
}) => {
  if (!appointments) return null;

  const { updateAppointments, deleteAppointments, getAppointmentByIDLocal } =
    useContext(AppointmentsContext);

  const [showAppointmentForm, setshowAppointmentForm] =
    useState<boolean>(false);
  const [selectedAppointment, setSelectedAppointment] =
    useState<CalendarAppointment | null>(null);

  const [masterForDay, setMasterForDay] = useState<CalendarAppointment[]>([]);
  const [currentAppointment, setCurrentAppointment] = useState<
    CalendarAppointment[]
  >([]);
  const [showSummaryDialog, setShowSummaryDialog] = useState(false);
  const [isConfirmationDeleteDialog, setIsConfirmationDeleteDialog] =
    useState<boolean>(false);
  const [isConfirmationCancelDialog, setIsConfirmationCancelDialog] =
    useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedRecurringType, setSelectedRecurringType] = useState<string>(
    recurringTypes[0].value,
  );
  const[isDelete,setIsDelete]=useState<boolean>(false);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [endTime, setEndTime] = useState<Date | null>(null);
  const [status, setStatus] = useState<any>(null);
  const [notes, setNotes] = useState<string>('');
  const [needToKnow, setNeedToKnow] = useState<string[]>([]);
  const [errors, setErrors] = useState<{ status?: string; notes?: string }>({});
  const { statusType } = useContext(CRMContext);
  const statusOptions = useMemo(
    () =>
      statusType
        .filter((status) =>
          isConfirmationCancelDialog
            ? status.cancellation
            : !status.cancellation,
        )
        .map((status) => ({
          value: status.statusId,
          label: status.statusName,
        })),
    [statusType, isConfirmationCancelDialog],
  );
  // When panel opens for a slot, use those slot appointments as initial currentAppointment
  useEffect(() => {
    if (!appointments || !appointments.length) {
      setCurrentAppointment([]);
      setStartTime(null);
      setEndTime(null);
      return;
    }

    setCurrentAppointment(appointments);
  }, [appointments]);

  useEffect(() => {
    if (!appointments || !appointments.length || !allAppointment?.length) {
      setMasterForDay([]);
      return;
    }

    const first = appointments[0];
    const rawStart = (first.startDateTime ?? (first as any).start) as
      | Date
      | string;
    const dayDate = new Date(rawStart);

    const sameDay = (a: CalendarAppointment) => {
      const s = new Date((a.startDateTime ?? (a as any).start) as any);
      return (
        s.getFullYear() === dayDate.getFullYear() &&
        s.getMonth() === dayDate.getMonth() &&
        s.getDate() === dayDate.getDate()
      );
    };

    setMasterForDay(allAppointment.filter(sameDay));
  }, [appointments, allAppointment]);

  useEffect(() => {
    if (!appointments.length) {
      setStartTime(null);
      setEndTime(null);
      return;
    }

    const starts = appointments
      .map((a) => a.startDateTime ?? (a as any).start)
      .filter(Boolean)
      .map((d) => new Date(d as any));

    if (!starts.length) {
      setStartTime(null);
      setEndTime(null);
      return;
    }

    const minStart = new Date(Math.min(...starts.map((d) => d.getTime())));
    const maxEnd = new Date(minStart);
    maxEnd.setMinutes(0, 0, 0);
    maxEnd.setHours(maxEnd.getHours() + 1);

    setStartTime(minStart);
    setEndTime(maxEnd);
  }, [appointments]);

  // Whenever search / time range changes, recompute currentAppointment from masterForDay
  useEffect(() => {
    const term = searchTerm.trim().toLowerCase();

    if (!masterForDay.length || !startTime || !endTime) {
      setCurrentAppointment([]);
      return;
    }

    const getAllAppointments = (appt: any): any[] => {
      const nested = (appt as any).allAppointmentsInGroup || [];
      return [appt, ...nested.flatMap(getAllAppointments)];
    };

    const flat = masterForDay.flatMap(getAllAppointments);

    const allAppts = Array.from(
      new Map(flat.map((a) => [a.id ?? a.appointmentId, a])).values(),
    );

    const filtered = allAppts.filter((appointment) => {
      const rawTitle =
        (appointment as any).title ??
        (appointment as any).appointmentName ??
        '';
      const title = String(rawTitle).toLowerCase();
      if (term && !title.includes(term)) return false;

      // For timeGridWeek/customDates -> ignore time range, only search text
      if (currentView !== 'timeGridWeek' && currentView !== 'customDates') {
        return true;
      }

      const start = new Date(
        (appointment.startDateTime ?? (appointment as any).start) as any,
      );

      const end = new Date(
        (appointment.endDateTime ?? (appointment as any).end) as any,
      );
      return start >= startTime && start <= endTime;
    });
  if(isDelete){
    return;
  };
    setCurrentAppointment(filtered);
  }, [searchTerm, masterForDay, startTime, endTime, currentView]);

  useEffect(() => {
    if (!status) return;
    setNeedToKnow([]);
    if (!status.isbillable) {
      setNeedToKnow((prev) => [
        ...prev,
        'The Selected Status is non-billable.Billing Minutes updated to 0.',
      ]);
    }
    if (!status.payable) {
      setNeedToKnow((prev) => [
        ...prev,
        'The Selected Status is non-payable. Earning Code updated to No pay.',
      ]);
    }
  }, [status]);

  const getAppointment = async (
    id: string,
  ): Promise<CalendarAppointment | undefined> => {
    try {
      const [appointment] = await getAppointmentByIDLocal(id);
      if (!appointment) return undefined;
      const localAppointment = {
        ...appointment,
        startDateTime: appointment.startDateTime
          ? toLocal(new Date(appointment.startDateTime))
          : undefined,
        endDateTime: appointment.endDateTime
          ? toLocal(new Date(appointment.endDateTime))
          : undefined,
      };
      return localAppointment;
    } catch (err) {
      console.log('Error fetching appointment by ID: ', err);
      return undefined;
    }
  };

  const handleEditAppointment = async (
    id: CalendarAppointment,
  ): Promise<void> => {
    await getAppointment(id)
      .then((appointment) => {
        onEdit && appointment && onEdit(appointment);
        onClose();
      })
      .catch((err) => {
        console.log('Error fetching appointment by ID: ', err);
      });
  };

  const handleDeleteAppointment = (appointment: CalendarAppointment): void => {
    setSelectedAppointment(appointment);
    setIsConfirmationDeleteDialog(true);
  };
const {getAllAppointments}=useContext(AppointmentsContext);  
  const handleSubmit = async (
    appointmentNew: CalendarAppointment,
  ): Promise<void> => {
    try {
      await updateAppointments([
        {
          ...appointmentNew,
          appointmentId: selectedAppointment?.appointmentId,
        },
      ]);
    } catch (error) {
      console.error('Error saving or fetching appointments:', error);
    } finally {
      setSelectedAppointment(null);
      setshowAppointmentForm(false);
    }
  };

  const { isFullAccess, isViewOnly, isNoAccess } = usePermissions();

  const getDeletePermissionLevel = useCallback(
    (appointment: CalendarAppointment): PermissionLevel => {
      const userId = sessionStorage.getItem('userId') || '';
      const isOwnAppointment =
        appointment?.staffs?.includes(userId) ||
        appointment?.staffIds?.includes(userId);

      const permissionKey = isOwnAppointment
        ? Permissions.DELETE_APPOINTMENT
        : Permissions.OTHER_DELETE_APPOINTMENT;

      if (isNoAccess(permissionKey)) return PermissionLevel.NO_ACCESS;
      if (isFullAccess(permissionKey)) return PermissionLevel.FULL_ACCESS;
      if (isViewOnly(permissionKey)) return PermissionLevel.VIEW_ONLY;

      return PermissionLevel.NO_ACCESS;
    },
    [isNoAccess, isFullAccess, isViewOnly],
  );

  const handleDelete = async (): Promise<void> => {
    try {
      await deleteAppointments([selectedAppointment], selectedRecurringType);
      setCurrentAppointment((prevAppointments) =>
        prevAppointments.filter(
          (apptmnt) => apptmnt.id !== selectedAppointment.id,
        ),
      );
      getAllAppointments(true);
      setIsDelete(true);
      setSelectedAppointment(null);
      setIsConfirmationDeleteDialog(false);
      setshowAppointmentForm(false);
    } catch (err) {
      console.error('Deletion failed', err);
    }
  };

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

  const cancelTarget: CalendarAppointment | undefined =
    (appointments && appointments.length === 1 ? appointments[0] : undefined) ??
    selectedAppointment ??
    undefined;

  const handleCancel = useAppointmentCancel({
    mode: 'edit',
    appointment: cancelTarget,
    selectedRecurringType,
    handleDialogClose: onClose,
  });

  const handleBackAppointment = (): void => {
    setshowAppointmentForm(false);
    setSelectedAppointment(null);
    setIsConfirmationDeleteDialog(false);
  };

  return (
    <>
      <div
        onClick={() => {
          setIsDelete(false);
          onClose();
          setSelectedAppointment(null);
          setshowAppointmentForm(false);
          setIsConfirmationDeleteDialog(false);
          setSearchTerm('');
          setStartTime(null);
          setMasterForDay([]); // 👈 reset
          setStatus(null);
          setEndTime(null);
          setCurrentAppointment([]);
        }}
        className={`fixed inset-0 z-50 bg-cpl-dialog-bg-grey transition-opacity duration-300 ${
          isOpen
            ? 'opacity-100 backdrop-blur-[1px]'
            : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Side panel with slide-in/out animation */}
      <div
        className={`fixed right-0 top-0 h-full z-50 bg-white shadow-lg min-w-[400px] max-w-[90%] transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="h-full flex flex-col">
          {showAppointmentForm ? (
            <div>
              <AppointmentSidePanel
                appointment={selectedAppointment}
                mode={'edit'}
                onSubmit={handleSubmit}
                onBack={handleBackAppointment}
                onCancel={() => {}}
                setIsConfirmationDeleteDialog={setIsConfirmationDeleteDialog}
                isCancelAppointment={isCancelAppointment}
              />
            </div>
          ) : (
            <div className="h-full flex flex-col">
              <div className="flex items-center justify-between mb-3 p-4 pb-0">
                <h2 className="text-[17px] font-semibold text-cpl-primary-dark-greyish-blue">
                  {appointments.length > 0
                    ? formatFullDate(new Date(appointments[0].start))
                    : 'Appointments'}
                </h2>
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setStartTime(null);
                    setEndTime(null);
                    setMasterForDay([]);
                    setCurrentAppointment([]);
                    onClose();
                  }}
                  className="p-1 rounded-full hover:bg-gray-100 transition-colors"
                >
                  <CloseIcon
                    color="var(--color-cpl-primary-dark-greyish-blue)"
                    height={'32px'}
                    width={'32px'}
                  />
                </button>
              </div>

              <div className="border-t border-cpl-secondary-light-grey p-4">
                <div className="relative py-2">
                  <div className="flex items-center border border-cpl-secondary-grey-mediem rounded-lg bg-white p-2">
                    <SearchIcon
                      width={16}
                      height={16}
                      color="var(--color-cpl-Secondary-grey-dark)"
                    />
                    <input
                      type="text"
                      placeholder="Search Here"
                      className="w-full pl-2 bg-transparent text-xs outline-none"
                      value={searchTerm}
                      onChange={(e) => {
                        setSearchTerm(e.target.value);
                      }}
                    />
                  </div>
                </div>
              </div>

              {(currentView === 'timeGridWeek' ||
                currentView === 'customDates') && (
                <div className="flex items-center justify-evenly px-4">
                  <TimePicker
                    time={startTime}
                    setTime={(value) => {
                      if (!value) {
                        setStartTime(null);
                        return;
                      }
                      if (endTime && value > endTime) {
                        setEndTime(value);
                      }
                      setStartTime(value);
                    }}
                    label="Start Time"
                    error={undefined}
                    disableManualInput
                    customClassNames="gap-5 max-w-[108px] px-2 rounded-[4px] bg-cpl-input-bg hover:bg-cpl-input-bg border-cpl-input-bg"
                    required
                  />

                  <TimePicker
                    time={endTime}
                    setTime={(value) => {
                      if (!value) {
                        setEndTime(null);
                        return;
                      }
                      if (startTime && value < startTime) {
                        setStartTime(value);
                      }
                      setEndTime(value);
                    }}
                    label="End Time"
                    error={undefined}
                    disableManualInput
                    customClassNames="gap-5 max-w-[108px] px-2 rounded-[4px] bg-cpl-input-bg hover:bg-cpl-input-bg border-cpl-input-bg"
                    required
                  />
                </div>
              )}

              {/* Scrollable content area */}
              <div className="flex-1 overflow-y-auto mt-4 px-4 pb-4">
                <div className="space-y-4">
                  {currentAppointment?.length ? (
                    <div className="flex flex-col gap-2">
                      {currentAppointment.map((appointment) => (
                        <EventMiniCard
                          key={appointment.id}
                          event={appointment}
                          actions={
                            <div className="flex items-center gap-1">
                              <button
                                className="p-1.5 rounded-[4px] bg-cpl-primary-greyish-blue"
                                onClick={() =>
                                  handleEditAppointment(appointment.id)
                                }
                              >
                                <EditIcon
                                  width={12}
                                  height={12}
                                  color="white"
                                />
                              </button>
                              <button
                                className="p-1.5 rounded-[4px] bg-cpl-primary-blue flex items-center justify-center"
                                onClick={() => {
                                  setSelectedAppointment(appointment);
                                  setIsConfirmationCancelDialog(true);
                                }}
                              >
                                <CancelCalenarIcon
                                  width={12}
                                  height={12}
                                  color="white"
                                />
                              </button>
                              {getDeletePermissionLevel(appointment) ===
                                PermissionLevel.FULL_ACCESS && (
                                <button
                                  className="p-1.5 rounded-[4px] border border-cpl-error-secondary"
                                  onClick={() => {
                                    handleDeleteAppointment(appointment);
                                  }}
                                >
                                  <TrashSimpleIcon
                                    width={12}
                                    height={12}
                                    color="var(--color-cpl-error-secondary)"
                                  />
                                </button>
                              )}
                            </div>
                          }
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="text-gray-500 py-4">
                      {searchTerm.length
                        ? 'No matching Appointment found'
                        : 'No Appointments Found'}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <AppointmentDialogController
            isOpen={showSummaryDialog}
            appointment={selectedAppointment}
            onClose={() => {
              setShowSummaryDialog(false);
            }}
            onDelete={({ appointment, selectedRecurringType }) => {
              deleteAppointments(
                [appointment.appointmentId],
                selectedRecurringType,
              );
              setShowSummaryDialog(false);
            }}
            onEdit={(appointment) => {
              onEdit?.(appointment);
              setShowSummaryDialog(false);
            }}
            showDeleteDialog={false}
          />

          <ConfirmationBottomPanel
            backTitle="Confirm Cancel"
            isOpen={isConfirmationCancelDialog}
            message="Are you sure you want to Cancel the appointment?"
            onClose={() => {
              setIsConfirmationCancelDialog(false);
              setStatus(null);
              setNotes('');
              setErrors({
                status: undefined,
                notes: undefined,
              });
              setSelectedRecurringType(recurringTypes[0].value);
              setNeedToKnow([]);
            }}
            isRepeat={selectedAppointment?.extendedProps?.isRepeat}
            buttonLabel="Cancel Appointment"
            selectedRecurringType={selectedRecurringType}
            setSelectedRecurringType={setSelectedRecurringType}
            handleOnClick={async () => {
              if (!validateCancel()) {
                return;
              }
              const appointment = await getAppointment(selectedAppointment?.id)
                .then((appointment) => {
                  return appointment;
                })
                .catch((err) => {
                  console.log('Error fetching appointment by ID: ', err);
                });
              handleCancel({
                ...appointment,
                startDateTime: toLocal(new Date(selectedAppointment?.start)),
                endDateTime: toLocal(new Date(selectedAppointment?.end)),
                status: status.statusId,
                notes: notes,
              }).then(() => {
                setIsConfirmationCancelDialog(false);
                setStatus(null);
                setNotes('');
                setErrors({
                  status: undefined,
                  notes: undefined,
                });
                setSelectedRecurringType(recurringTypes[0].value);
              });
            }}
            status={status}
            setStatus={setStatus}
            notes={notes}
            setNotes={setNotes}
            statusOptions={statusOptions}
            statusType={statusType}
            errors={errors}
            isCancel={true}
            needToKnow={needToKnow}
          />

          <ConfirmationBottomPanel
            backTitle="Confirm Delete"
            isOpen={isConfirmationDeleteDialog}
            message="Are you sure you want to delete the appointment?"
            onClose={() => {
              setIsConfirmationDeleteDialog(false);
            }}
            isRepeat={selectedAppointment?.extendedProps?.isRepeat}
            buttonLabel="Delete"
            selectedRecurringType={selectedRecurringType}
            setSelectedRecurringType={setSelectedRecurringType}
            handleOnClick={handleDelete}
          />
        </div>
      </div>
    </>
  );
};

export default ShowMoreAppointmentSidePanel;
