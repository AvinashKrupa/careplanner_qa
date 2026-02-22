/* eslint-disable max-lines-per-function */
import type { FC } from 'react';
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from 'react';
import type { CalendarAppointment } from '../eventTypes';
import { appointmentReducer } from './reducers/appointmentReducer';
import {
  notificationService,
  type NotificationAction,
} from './services/NotificationService';
import { useAppointments2 } from '../hooks/useAppointments2';
import {
  CalendarView,
  EditRType,
  MainCalendarView,
} from '../components/Scheduler/types';
import { CRMContext } from './CrmProvider';
import { LayoutContext } from './LayoutProvider';
import {
  addAppointment,
  updateAppointment,
  deleteAppointment,
  updateAppointmentVerification,
  getAppointmentByID,
  getAppointmentVerification,
  cancelAppointment,
} from '../services/appointmentService';
import { useQueryClient } from '@tanstack/react-query';
import { endOfWeek, startOfWeek } from 'date-fns';
import { getappointmentMetaDataPayload } from '../components/AppointmentDialog/utils';
import { IAppointmentVerificationResponse } from '../components/AppointmentDialog/types';
import { useOrganization } from '@/hooks/useOrganization';
import { showToast } from '../utils/toastUtils';
import { filterAppointments } from '../utils/appointmentFilter.utils';
import { ApiRuleError } from '../components/AppointmentDialog/Error/context/ValidationRules/types';
import {
  AppointmentsContextType,
  AppointmentsProviderProps,
  NormalizedAppointment,
} from '../appointmentTypes';
import { getMonthKeyFromDate } from './utils';

export const AppointmentsContext = createContext<
  AppointmentsContextType | undefined
>(undefined);

export const AppointmentsProvider: FC<AppointmentsProviderProps> = ({
  children,
}) => {
  const queryClient = useQueryClient();
  const [dateRange, setDateRange] = useState<
    { start: Date; end: Date } | undefined
  >({ start: startOfWeek(new Date()), end: endOfWeek(new Date()) });
  const [currentView, setCurrentView] = useState<CalendarView>('timeGridWeek');
  const [mainCalendarView, setMainCalendarView] =
    useState<MainCalendarView>('timeGridWeek');
  const [loading, setLoading] = useState<boolean>(false);
  const token = sessionStorage.getItem('authToken');

  const isAuthorized = !!token;

  const organizationId = useOrganization()?.organizationId;

  const {
    selectedClientsIds,
    selectedStaffIds,
    selectedTeamsIds,
    staff,
    clients,
    services,
  } = useContext(CRMContext);

  const { calendarPreferences } = useContext(LayoutContext);

  const { getAppointments, updateWeekAppointments } = useAppointments2();

  const onDateChange = (newRange): void => {
    setDateRange(newRange);
  };

  const [appointmentsState, dispatch] = useReducer(appointmentReducer, []);

  const getAllAppointments = (isRefresh?: boolean): Promise<void> => {
    if (!isAuthorized) {
      return Promise.resolve();
    }
    return getAppointments(
      dateRange.start,
      dateRange.end,
      selectedStaffIds,
      selectedClientsIds,
      isRefresh,
    )
      .then((appointments) => {
        // Apply preference filters
        let filteredAppointments = appointments;

        // Apply status filtering if preferences exist
        if (calendarPreferences && calendarPreferences.status) {
          // const { active, cancelled } = calendarPreferences.status;

          filteredAppointments = filterAppointments(
            filteredAppointments,
            calendarPreferences,
          ).map((appointment) => {
            return {
              ...appointment,
              overlapCount: 0,
              isLastVisible: false,
            };
          });
        }

        if (
          mainCalendarView === 'timeGridWeek' ||
          (mainCalendarView === 'customDates' &&
            [
              'custom2Day',
              'custom3Day',
              'custom4Day',
              'custom5Day',
              'custom6Day',
              'custom7Day',
              'timeGridWeek',
            ].includes(currentView))
        ) {
          filteredAppointments = updateWeekAppointments(
            'timeGridWeek',
            filteredAppointments,
          );
        }
        dispatch({
          type: 'SET_APPOINTMENTS',
          payload: [...filteredAppointments],
        });
      })
      .catch((error) => {
        console.error('Failed to load appointments:', error);
        showToast(
          'Appointments cannot be loaded right now. Please try again.',
          'error',
        );
      });
  };

  useEffect(() => {
    getAllAppointments();
  }, [
    dateRange,
    selectedStaffIds,
    selectedClientsIds,
    selectedTeamsIds,
    calendarPreferences,
    mainCalendarView,
    currentView,
    organizationId,
  ]);

  useEffect(() => {
    const subscription = notificationService.notifications$.subscribe(
      (action: NotificationAction) => {
        switch (action.type) {
          case 'NEW_APPOINTMENT':
            dispatch({ type: 'NEW_APPOINTMENT', payload: action.payload });
            break;
          case 'UPDATE_APPOINTMENT':
            dispatch({ type: 'UPDATE_APPOINTMENT', payload: action.payload });
            break;
          case 'DELETE_APPOINTMENT':
            dispatch({ type: 'DELETE_APPOINTMENT', payload: action.payload });
            break;
          default:
            break;
        }
      },
    );
    return () => subscription.unsubscribe();
  }, []);

  const handleLoading = (isLoading: boolean): void => {
    setLoading(isLoading);
  };

  const addAppointments = async (
    newAppointments: CalendarAppointment[],
    syncBackendErrorsToTabs?: (errors: ApiRuleError) => void,
  ): Promise<CalendarAppointment[]> => {
    try {
      setLoading(true);
      const createdAppointments: CalendarAppointment[] = [];

      for (let appointment of newAppointments) {
        if (appointment?.rrule) {
          appointment = {
            ...appointment,
            appointmentMetaData: getappointmentMetaDataPayload({
              appointment: appointment,
            }),
          };
          delete appointment['rrule'];
        }
        const response = await addAppointment(organizationId, appointment);
        if (response?.appointmentId?.length) {
          const utcAppointment = {
            ...appointment,
            appointmentId: response?.appointmentId,
            startDateTime: (appointment.startDateTime as Date)
              ?.toISOString()
              .replace('.000Z', ''),
            endDateTime: (appointment.endDateTime as Date)
              ?.toISOString()
              .replace('.000Z', ''),
            staffs: (appointment.staffIds || []).map((id) => ({
              staffId: id,
              staffName:
                staff?.staffs?.find((obj) => obj.staffId === id)?.staffName ||
                '',
            })),
            ...(appointment?.appointmentType === 'Service' && {
              clients: (appointment.clientIds || []).map((id) => ({
                clientId: id,
                clientName:
                  clients?.clients?.find((obj) => obj.clientId === id)
                    ?.clientName || '',
              })),
              services: [
                {
                  serviceId: appointment.serviceId,
                  serviceName:
                    services?.find(
                      (service) => service.serviceId === appointment.serviceId,
                    )?.serviceName || '',
                },
              ] as [{ serviceId: string; serviceName?: string }],
            }),
          };
          if (Array.isArray(response.warnings)) {
            syncBackendErrorsToTabs(response.warnings);
          }

          createdAppointments.push(utcAppointment);
        }
      }

      // Add to queryClient under the month key
      if (createdAppointments.length > 0) {
        // Use the month of the first created appointment
        const firstStart = new Date(createdAppointments[0].startDateTime);
        const startMonth = new Date(
          firstStart.getFullYear(),
          firstStart.getMonth(),
          1,
        );

        if (startMonth) {
          const monthKey = `${startMonth.getFullYear()}-${(startMonth.getMonth() + 1).toString().padStart(2, '0')}`;
          queryClient.setQueryData(
            ['appointments', monthKey],
            (oldData: CalendarAppointment[] = []) => {
              if (!oldData.length) return [...createdAppointments];
              return [...oldData, ...createdAppointments];
            },
          );
        }
      }

      dispatch({ type: 'NEW_APPOINTMENT', payload: createdAppointments });
      return createdAppointments;
    } catch (error) {
      console.error('Failed to add appointment(s):', error);
      // ✅ Show error toast
      throw error;
    }
  };

  const cancelAppointments = async (
    cancelledAppointments: CalendarAppointment[],
    appointmentEditType?: EditRType,
  ): Promise<void> => {
    if (!cancelledAppointments || cancelledAppointments.length === 0) return;
    const appointment = cancelledAppointments[0];

    const baseUtcAppointment = {
      startDateTime: (appointment.startDateTime as Date)
        ?.toISOString()
        .replace('.000Z', ''),
      endDateTime: (appointment?.endDateTime as Date)
        ?.toISOString()
        .replace('.000Z', ''),
    };

    const utcAppointment = {
      ...appointment,
      ...baseUtcAppointment,
      staffs: (appointment.staffs || []).map((staff) => ({
        staffId: staff?.id,
        staffName: staff?.staffName || '',
      })),
      isCancel: true,
      ...(appointment?.appointmentType === 'Service' && {
        clients: (appointment.clients || []).map((client) => ({
          clientId: client?.id,
          clientName: client?.clientName || '',
        })),
        services: [
          {
            serviceId: appointment.serviceId,
            serviceName:
              services?.find(
                (service) => service.serviceId === appointment.serviceId,
              )?.serviceName || '',
          },
        ],
      }),
    };
    try {
      await cancelAppointment(organizationId, appointment, appointmentEditType);
      dispatch({
        type: 'UPDATE_APPOINTMENT',
        payload: [utcAppointment],
      });
      showToast('Appointment Canceled Successfully!', 'success');
    } catch (error) {
      showToast('Failed to cancel appointment. Please try again.', 'error');
      console.log(error);
    }
  };

  const updateAppointments = async (
    updatedAppointments: CalendarAppointment[],
    appointmentEditType?: EditRType,
    reccuranceChanged?: boolean,
    syncBackendErrorsToTabs?: (errors: unknown[]) => void,
  ): Promise<CalendarAppointment> => {
    if (!updatedAppointments || updatedAppointments.length === 0) return;
    setLoading(true);
    const appointment = updatedAppointments[0];

    const baseUtcAppointment = {
      startDateTime: (appointment.startDateTime as Date)
        ?.toISOString()
        .replace('.000Z', ''),
      endDateTime: (appointment?.endDateTime as Date)
        ?.toISOString()
        .replace('.000Z', ''),
    };

    const staffs = (appointment.staffs || []).map((staff) => ({
      staffId: staff?.id || staff?.staffId,
      staffName: staff?.staffName || '',
    }));

    const utcAppointment = {
      ...appointment,
      extendedProps: {
        ...appointment.extendedProps,
        staffs: staffs,
        appointmentName: appointment?.title,
      },
      ...baseUtcAppointment,
      staffs: staffs,
      ...(appointment?.appointmentType === 'Service' && {
        clients: (appointment.clients || []).map((client) => ({
          clientId: client?.id,
          clientName: client?.clientName || '',
        })),
        services: [
          {
            serviceId: appointment.serviceId,
            serviceName:
              services?.find(
                (service) => service.serviceId === appointment.serviceId,
              )?.serviceName || '',
          },
        ],
      }),
    };
    try {
      const response = await updateAppointment(
        organizationId,
        appointment,
        appointmentEditType,
        reccuranceChanged,
      );
      if (response.warnings) {
        syncBackendErrorsToTabs?.(response.warnings); // raw API payload
      }

      const monthKey = getMonthKeyFromDate(utcAppointment.startDateTime);

      queryClient.setQueryData(
        ['appointments', organizationId, monthKey],
        (oldData: CalendarAppointment[] = []) => {
          return oldData.map((item) =>
            item.appointmentId === utcAppointment.appointmentId
              ? { ...item, ...utcAppointment }
              : item,
          );
        },
      );

      dispatch({
        type: 'UPDATE_APPOINTMENT',
        payload: [utcAppointment],
      });
      return response;
    } catch (error) {
      throw error;
    }
  };

  const updateAppointmentFromVerificaton = async (
    appointment: CalendarAppointment,
    verificationPayload?: IAppointmentVerificationResponse,
  ): Promise<void> => {
    let resp = null;
    setLoading(true);
    const cleanVerification = {
      ...verificationPayload?.verification,
      appointmentId: appointment.appointmentId,
      organizationId: organizationId,
      modifiedById: '7801102c-0179-402c-8824-2c03524f03fe', // Add ModifiedById if required
    };
    if (verificationPayload?.verification?.staffDetails) {
      cleanVerification.staffDetails =
        verificationPayload.verification.staffDetails?.map((staff) => ({
          ...staff,
          signature: undefined, // Remove signature
        })) || [];
    }
    if (verificationPayload?.verification?.clientDetails) {
      cleanVerification.clientDetails =
        verificationPayload.verification.clientDetails?.map((client) => ({
          ...client,
          signature: undefined, // Remove signature
        })) || [];
    }

    // Call update if verification IDs exist, otherwise create
    resp = await updateAppointmentVerification(
      organizationId,
      appointment.appointmentId,
      cleanVerification,
    );

    const isOneStaff = cleanVerification?.staffDetails?.length === 1;
    if (isOneStaff) {
      const staff = cleanVerification?.staffDetails?.[0];
      const utcAppointment = {
        ...appointment,
        startDateTime: isOneStaff
          ? staff?.fromTime?.toISOString().replace('.000Z', '')
          : (appointment.startDateTime as Date)
              ?.toISOString()
              .replace('.000Z', ''),
        endDateTime: isOneStaff
          ? staff?.endTime?.toISOString().replace('.000Z', '')
          : (appointment.endDateTime as Date)
              ?.toISOString()
              .replace('.000Z', ''),
        staffs: [...(appointment.staffs || [])].map((staff) => ({
          staffId: staff?.id || staff?.staffId,
          staffName: staff?.staffName || '',
        })),
        clients: [...(appointment.clients || [])].map((client) => ({
          clientId: client?.id,
          clientName: client?.clientName || '',
        })),
        services: [
          {
            serviceId: appointment.serviceId,
            serviceName:
              services?.find(
                (service) => service.serviceId === appointment.serviceId,
              )?.serviceName || '',
          },
        ],
        appointmentCompletionStatus: staff?.isCompleted
          ? 'Completed'
          : 'Incomplete',
      };
      dispatch({
        type: 'UPDATE_APPOINTMENT',
        payload: [utcAppointment],
      });
    }

    return resp;
  };

  const normalizeAppointment = (
    appointment: CalendarAppointment,
  ): NormalizedAppointment => {
    const appointmentId = appointment.appointmentId || appointment.id;

    const startDateTime = appointment.startDateTime || appointment.start;

    const extendedProps = appointment.extendedProps || {
      overlapCount: appointment.overlapCount,
      isLastVisible: appointment.isLastVisible,
    };

    return {
      appointmentId,
      startDateTime,
      extendedProps,
      raw: appointment,
    };
  };

  const deleteAppointments = async (
    appointmentsToDelete: CalendarAppointment[],
    selectedRecurringType?: EditRType,
  ): Promise<void> => {
    try {
      const deletedAppointmentIds: string[] = [];

      for (const appointment of appointmentsToDelete) {
        const normalized = normalizeAppointment(appointment);

        if (!normalized.appointmentId) {
          console.warn('Skipping delete: appointmentId missing', appointment);
          continue;
        }

        await deleteAppointment(
          organizationId,
          normalized.appointmentId,
          selectedRecurringType,
        );

        // If last visible with overlap → full refresh
        if (
          normalized.extendedProps?.isLastVisible &&
          normalized.extendedProps?.overlapCount
        ) {
          getAllAppointments(true);
          showToast('Appointment Deleted Successfully!', 'success');
          return;
        }

        deletedAppointmentIds.push(normalized.appointmentId);

        const deletedAppointment = appointmentsState.find(
          (a) => a.appointmentId === normalized.appointmentId,
        );

        if (deletedAppointment?.startDateTime) {
          const start = new Date(deletedAppointment.startDateTime);
          const monthKey = `${start.getFullYear()}-${String(
            start.getMonth() + 1,
          ).padStart(2, '0')}`;

          queryClient.setQueryData(
            ['appointments', monthKey],
            (oldData: CalendarAppointment[] = []) =>
              oldData.filter(
                (a) => !deletedAppointmentIds.includes(a.appointmentId),
              ),
          );
        }
      }

      dispatch({
        type: 'DELETE_APPOINTMENT',
        payload: appointmentsToDelete,
      });

      showToast('Appointment Deleted Successfully!', 'success');
    } catch (error) {
      console.error('Delete appointment failed:', error);
      showToast('Failed to delete appointment. Please try again.', 'error');
    }
  };

  const getAppointmentByIDLocal = async (
    appointmentId: string,
  ): Promise<CalendarAppointment[] | null> => {
    return getAppointmentByID(organizationId, appointmentId);
  };

  const getAppointmentVerificationLocal = async (
    appointmentId: string,
  ): Promise<IAppointmentVerificationResponse | null> => {
    return getAppointmentVerification(organizationId, appointmentId);
  };

  const contextValue = useMemo(
    () => ({
      loading,
      handleLoading,
      appointments: [...appointmentsState],
      getAllAppointments,
      addAppointments,
      updateAppointments,
      deleteAppointments,
      cancelAppointments,
      dateRange,
      onDateChange,
      currentView,
      setCurrentView,
      mainCalendarView,
      setMainCalendarView,
      setDateRange,
      updateAppointmentFromVerificaton,
      getAppointmentByIDLocal,
      getAppointmentVerificationLocal,
    }),
    [
      loading,
      appointmentsState,
      getAllAppointments,
      addAppointments,
      updateAppointments,
      deleteAppointments,
      cancelAppointments,
      dateRange,
      onDateChange,
      currentView,
      setCurrentView,
      mainCalendarView,
      setMainCalendarView,
      setDateRange,
      updateAppointmentFromVerificaton,
      updateAppointment,
      getAppointmentByIDLocal,
    ],
  );
  return (
    <AppointmentsContext.Provider value={contextValue}>
      {children}
    </AppointmentsContext.Provider>
  );
};
