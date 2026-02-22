/* eslint-disable */
import Scheduler from './Scheduler';
import { useCallback, useContext, useState } from 'react';
import { AppointmentsContext } from '../../contextProvider/AppointmentContextProvider';
import { DndContext } from '@dnd-kit/core';
import { useDraggableCenteredPosition } from '@/hooks/useDraggableCenteredPosition';
import AppointmentDialogContainer from '../AppointmentDialog/AppointmentDialogContainer';
import { CalendarAppointment, IextendedProps } from '../../eventTypes';
import { IAppointmentDialog } from './types';
import { getMonthsInRange } from '../../hooks/useAppointments2';
import { useQueryClient } from '@tanstack/react-query';
import AppointmentDialogController from '../AppointmentSummaryDialog/AppointmentDialogController';
import { usePermissions } from '@/pages/Calendar/contextProvider/PermissionProvider';
import { toLocal } from '@/utils/dateUtils';
import { Permissions } from '@/lib/permissions';

export enum PermissionLevel {
  NO_ACCESS = 'NO_ACCESS',
  VIEW_ONLY = 'VIEW_ONLY',
  FULL_ACCESS = 'FULL_ACCESS',
}

function SchedulerContainer(): JSX.Element {
  const {
    appointments,
    onDateChange,
    currentView,
    mainCalendarView,
    setMainCalendarView,
    getAllAppointments,
    deleteAppointments,
    updateAppointments,
    getAppointmentByIDLocal,
  } = useContext(AppointmentsContext);
  const queryClient = useQueryClient();
  
  const [dialogState, setDialogState] = useState<{
    isOpen: boolean;
    mode: 'create' | 'edit';
    initialDate?: Date;
    appointment?: CalendarAppointment;
    position?: { x: number; y: number };
    dialogId: string;
  }>({
    isOpen: false,
    mode: 'create',
    dialogId: 'createAppointmentDialog',
  });
  const [AppointmentDialog, setAppointmentDialog] =
    useState<IAppointmentDialog>({
      isOpen: false,
      appointment: null,
    });
   const userId = sessionStorage.getItem('userId');
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const { isFullAccess } = usePermissions();
  const canCreateAppointment = isFullAccess(Permissions.CREATE_APPOINTMENT);
  const { resolveStaffPermission } = usePermissions();
  
  const { resetToCenter, handleDrag } = useDraggableCenteredPosition({
    elementWidth: 600,
    elementHeight: 400,
  });

  const handleDialogClose = (): void => {
    setDialogState((prev) => ({
      ...prev,
      isOpen: false,
      mode: 'create',
      initialDate: new Date(),
      appointment: null,
      dialogId: 'createAppointmentDialog',
    }));
    resetToCenter();
  };

  const handleAppointmentDelete = async ({
    appointment,
    selectedRecurringType,
  }): Promise<void> => {
    try {
      await deleteAppointments(
        [appointment],
        appointment.appointmentmetadataid ? selectedRecurringType : 'this',
      );
      setShowDeleteDialog(false);
      setAppointmentDialog((prev) => ({ ...prev, isOpen: false }));
      if (appointment.appointmentmetadataid) {
        getAllAppointments(true);
      }
    } catch (err) {
      console.error('Deletion failed', err);
    }
  };

  // const handleDeleteSuccess = () => {
  //   setShowDeleteDialog(false);
  //   setAppointmentDialog((prev) => ({ ...prev, isOpen: false }));
  // };

  const handleDateClick = (date: Date): void => {
    if (!canCreateAppointment) return;
    setDialogState({
      isOpen: true,
      mode: 'create',
      initialDate: date,
      dialogId: 'createAppointmentDialog',
    });
  };

  const openCreateAppointmentDialog = (isOpen?: boolean): void => {
    setDialogState({
      isOpen: isOpen,
      mode: 'create',
      initialDate: new Date(),
      dialogId: 'createAppointmentDialog',
    });
  };

const handleEventClick = async (
  id: string,
  extendedProps: IextendedProps,
): Promise<void> => {
  try {
    const [appointment] = await getAppointmentByIDLocal(id);
    if (!appointment) return;

    if (!appointment.appointmentId) return;

    const permissionLevel = resolveStaffPermission({
      staffId: appointment?.staffIds?.[0],
      loggedInUserId: userId,
      myPermission: Permissions.APPOINTMENT_INFO,
      otherPermission: Permissions.OTHER_APPOINTMENT_INFO,
    });
    if (permissionLevel === PermissionLevel.NO_ACCESS) return;

    setAppointmentDialog((prev) => ({
      ...prev,
      isOpen: true,
      appointment: {
        ...appointment,
        extendedProps,
      },
    }));
  } catch (err) {
    console.log('Error fetching appointment by ID:', err);
  }
};



  const appointmentOnClose = (): void => {
    setAppointmentDialog((prev) => {
      return {
        ...prev,
        isOpen: false,
      };
    });
  };

  const handleOpenDialog = (): void => {
    setAppointmentDialog((prev) => ({ ...prev, isOpen: true }));
  };

  const updateAppointmentTime = async (
    updatedEvent: CalendarAppointment,
  ): Promise<void> => {
    try {
      // Update state OR send to backend
      const resp = await updateAppointments([updatedEvent]);
      const utcAppointment = {
        ...updatedEvent,
        appointmentId: resp?.appointmentId,
        startDateTime: (updatedEvent.startDateTime as Date)
          ?.toISOString()
          .replace('.000Z', ''),
        endDateTime: (updatedEvent.endDateTime as Date)
          ?.toISOString()
          .replace('.000Z', ''),
        isLastVisible: false,
        overlapCount: 0,
      };
   
      if (resp?.appointmentId) {
        const { currentMonths, extraMonths } = getMonthsInRange(
          new Date(utcAppointment.startDateTime),
          new Date(utcAppointment.endDateTime),
        );

        let anotherMonthEvent: CalendarAppointment = null;

        for (const month of currentMonths) {
          // Update query cache
          queryClient.setQueryData(
            ['appointments', month],
            (oldData: CalendarAppointment[] = []) => {
              // If no existing data, return new array with the updated event
              if (!oldData.length) return [updatedEvent];

              let updateAppmts = [...oldData];

              const findIndex = updateAppmts.findIndex(
                (appointment) =>
                  appointment.appointmentId === updatedEvent.appointmentId,
              );

              updateAppmts[findIndex] = {
                ...utcAppointment,
              };

              if (updateAppmts[-1]) {
                anotherMonthEvent = updateAppmts[-1];
                updateAppmts = updateAppmts.filter(
                  (appt) => appt.appointmentId !== updatedEvent.appointmentId,
                );
              }

              return updateAppmts;
            },
          );
        }

        if (anotherMonthEvent?.appointmentId) {
          for (const month of extraMonths) {
            queryClient.setQueryData(
              ['appointments', month],
              (oldData: CalendarAppointment[] = []) => {
                if (!oldData.length) return [];

                const updateAppmts = [...oldData];

                const findIndex = updateAppmts.findIndex(
                  (appointment) =>
                    appointment.appointmentId ===
                    anotherMonthEvent?.appointmentId,
                );

                updateAppmts[findIndex] = {
                  ...anotherMonthEvent,
                };

                return updateAppmts;
              },
            );
          }
        }
        getAllAppointments();
      }
    } catch (err) {
      console.log(err);
    }
  };

const handleDateChange = (info): void => {
    if (mainCalendarView === 'customDates') {
      return;
    }

    const to = new Date(new Date(info.end).getTime() - 1); // 1 ms
    onDateChange({
      start: new Date(info.start),
      end: to,
    });
  };

  // Handler to open AppointmentDialogContainer in edit mode
  const handleEditAppointment = useCallback(
    async (appointment: CalendarAppointment): Promise<void> => {
      if (appointment?.appointmentmetadataid) {
        setDialogState({
          isOpen: true,
          mode: 'edit',
          initialDate: appointment.startDateTime
            ? toLocal(new Date(appointment.startDateTime))
            : undefined,
          appointment,
          dialogId: 'editAppointmentDialog',
        });
        setAppointmentDialog((prev) => ({ ...prev, isOpen: false }));
      } else if (appointment?.appointmentId) {
        setDialogState({
          isOpen: true,
          mode: 'edit',
          initialDate: appointment.startDateTime
            ? toLocal(new Date(appointment.startDateTime))
            : undefined,
          appointment,
          dialogId: 'editAppointmentDialog',
        });
        setAppointmentDialog((prev) => ({ ...prev, isOpen: false }));
      }
    },
    [],
  );
  return (
    <DndContext
      onDragEnd={(event) => {
        if (event.active.id === dialogState.dialogId) {
          handleDrag(event.delta.x, event.delta.y);
        }
      }}
    >
    
      <Scheduler
        currentView={currentView}
        appointments={appointments}
        onDateClick={handleDateClick}
        onEventClick={handleEventClick}
        handleDateChange={handleDateChange}
        setCreateAppointmentDialogOpen={openCreateAppointmentDialog}
        updateAppointmentTime={updateAppointmentTime}
        mainCalendarView={mainCalendarView}
        setMainCalendarView={setMainCalendarView}
        handleEditAppointment={handleEditAppointment}
      />
      {/* Appointment Edit/Create Dialog */}
      <AppointmentDialogContainer
        isOpen={dialogState.isOpen}
        handleDialogClose={handleDialogClose}
        mode={dialogState.mode}
        initialDate={dialogState.initialDate}
        appointment={dialogState.appointment}
        title={
          dialogState.mode === 'create'
            ? 'Create New Appointment'
            : 'Edit Appointment'
        }
        dialogId={dialogState.dialogId}
        handleOpenDialog={handleOpenDialog}
        onDelete={({ appointment, selectedRecurringType }) =>
          handleAppointmentDelete({
            appointment: appointment,
            selectedRecurringType: selectedRecurringType,
          })
        }
      />
      {/* Summary Dialog */}
      <AppointmentDialogController
        isOpen={AppointmentDialog.isOpen}
        appointment={AppointmentDialog.appointment}
        onClose={appointmentOnClose}
        onDelete={({ appointment, selectedRecurringType }) =>
          handleAppointmentDelete({
            appointment: appointment,
            selectedRecurringType: selectedRecurringType,
          })
        }
        showDeleteDialog={showDeleteDialog}
        onEdit={handleEditAppointment}
        handleOpenDialog={handleOpenDialog}
      />
    </DndContext>
  );
}

export default SchedulerContainer;
