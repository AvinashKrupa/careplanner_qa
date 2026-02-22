import { useEffect, useContext, useRef, useCallback } from 'react';
import { UseFormGetValues, UseFormSetValue } from 'react-hook-form';
import { CRMContext } from '@/pages/Calendar/contextProvider/CrmProvider';
import { CalendarAppointment } from '@/pages/Calendar/eventTypes';
import {
  ClientVerificationData,
  ISelectOption,
  StaffVerificationData,
} from '@/pages/Calendar/components/AppointmentDialog/types';
import { IEarningDetails } from '@/pages/Calendar/components/User/types';
import { mergeDateAndTime } from '@/pages/Calendar/components/AppointmentDialog/utils';

interface UseVerificationDataProps {
  mode: 'create' | 'edit';
  appointment: CalendarAppointment | null;
  staffNames: Array<{ id: string; staffName: string }>;
  clientNames: Array<{ id: string; clientName: string }>;
  setValue: UseFormSetValue<unknown>;
  getValues: UseFormGetValues<unknown>;
  appointmentVerificationData?: {
    staffVerifications: StaffVerificationData[];
    clientVerifications: ClientVerificationData[];
  };
  earningCodesMap: Record<
    string,
    Array<ISelectOption & { earningCodeId: string }>
  >;
  setEarningCodesMap: React.Dispatch<
    React.SetStateAction<
      Record<string, Array<ISelectOption & { earningCodeId: string }>>
    >
  >;
}

interface UseVerificationDataReturn {
  earningCodesMap: Record<string, ISelectOption[]>;
}

export const useVerificationData = ({
  mode,
  appointment,
  staffNames,
  clientNames,
  setValue,
  getValues,
  earningCodesMap,
  setEarningCodesMap,
  appointmentVerificationData,
}: UseVerificationDataProps): UseVerificationDataReturn => {
  const { getEarningCodeByStaffIdLocal, defaultEarningCodes } =
    useContext(CRMContext);

  const previousStaffNamesRef = useRef<string>('');
  const previousClientNamesRef = useRef<string>('');
  const isInitialDataSetRef = useRef<boolean>(false);

  const getDefaultEarningCodeByType = useCallback((): string | undefined => {
    if (!defaultEarningCodes) return undefined;

    const appointmentType = getValues('appointmentInfo.appointmentType');

    switch (appointmentType) {
      case 'Non-Service':
        return defaultEarningCodes.nonServiceAppointment;

      case 'Break Time':
        return defaultEarningCodes.breakTimeAppointment;

      case 'Drive Time':
        return defaultEarningCodes.driveTimeAppointment;

      default:
        return undefined;
    }
  }, [defaultEarningCodes, appointment?.appointmentType]);

  // Set initial verification data from appointmentVerificationData
  useEffect(() => {
    if (
      mode === 'edit' &&
      appointmentVerificationData &&
      !isInitialDataSetRef.current
    ) {
      // Get existing verifications from form state
      const existingStaffVerifications =
        getValues('verification.staffVerifications') || [];
      const existingClientVerifications =
        getValues('verification.clientVerifications') || [];

      // Merge staff verifications: override matching IDs, keep non-matching ones
      if (appointmentVerificationData.staffVerifications?.length > 0) {
        const mergedStaffVerifications = existingStaffVerifications.map(
          (existingStaff) => {
            // Find matching verification data by staffId
            const incomingStaff =
              appointmentVerificationData.staffVerifications.find(
                (staff) => staff.staffId === existingStaff.staffId,
              );

            // If found, override with incoming data, otherwise keep existing
            return incomingStaff
              ? { ...existingStaff, ...incomingStaff }
              : existingStaff;
          },
        );

        setValue('verification.staffVerifications', mergedStaffVerifications, {
          shouldDirty: false,
          shouldValidate: false,
          shouldTouch: false,
        });
      }

      // Merge client verifications: override matching IDs, keep non-matching ones
      if (appointmentVerificationData.clientVerifications?.length > 0) {
        const mergedClientVerifications = existingClientVerifications.map(
          (existingClient) => {
            // Find matching verification data by clientId
            const incomingClient =
              appointmentVerificationData.clientVerifications.find(
                (client) => client.clientId === existingClient.clientId,
              );

            // If found, override with incoming data, otherwise keep existing
            return incomingClient
              ? { ...existingClient, ...incomingClient }
              : existingClient;
          },
        );

        setValue(
          'verification.clientVerifications',
          mergedClientVerifications,
          {
            shouldDirty: false,
            shouldValidate: false,
            shouldTouch: false,
          },
        );
      }

      isInitialDataSetRef.current = true;
    }
  }, [mode, appointmentVerificationData, setValue, getValues]);

  // Helper for fetching earning codes (memoized to prevent recreating on every render)
  const fetchEarningCodes = useCallback(
    async (staffId: string): Promise<void> => {
      try {
        const [staffsEarningCodes] =
          await getEarningCodeByStaffIdLocal(staffId);
        const options: ISelectOption[] =
          staffsEarningCodes?.earningDetails?.map((code: IEarningDetails) => ({
            label: code?.earningCode,
            value: code?.id,
          })) || [];

        setEarningCodesMap((prev) => ({
          ...prev,
          [staffId]: options,
        }));
      } catch (err) {
        console.error(`Failed to load earning codes for staff ${staffId}`, err);
      }
    },
    [getEarningCodeByStaffIdLocal, setEarningCodesMap],
  );

  // handle Staff Changes and load default verification data
  useEffect(() => {
    if (mode === 'edit' && isInitialDataSetRef.current) {
      const staffNamesKey = staffNames
        ?.map((s) => s.id)
        ?.sort()
        ?.join(',');

      // Skip if same staff members
      if (previousStaffNamesRef.current === staffNamesKey) {
        return;
      }

      previousStaffNamesRef.current = staffNamesKey;
      const startTime = getValues('appointmentInfo.startTime');
      const endTime = getValues('appointmentInfo.endTime');

      const startDateTime = mergeDateAndTime(
        new Date(appointment.startDateTime),
        new Date(startTime),
      );
      const endDateTime = mergeDateAndTime(
        new Date(appointment.startDateTime),
        new Date(endTime),
      );

      const sortedStaffNames =
        staffNames &&
        [...staffNames]?.sort((a, b) => a.staffName.localeCompare(b.staffName));

      // Get all existing verifications
      const existingVerifications =
        getValues('verification.staffVerifications') || [];

      // Create a new array preserving existing verifications and adding new ones
      const updatedVerifications = sortedStaffNames?.map((staff) => {
        // Find existing verification for this staff by staffId
        const existingVerification = existingVerifications.find(
          (verification) => verification?.staffId === staff.id,
        );

        let earningCodeValue = existingVerification?.earningCode || '';

        // If no earning code selected yet, try applying default
        if (!earningCodeValue) {
          const defaultId = getDefaultEarningCodeByType();
          const staffEarningOptions = earningCodesMap[staff.id] || [];
          const matchedDefault = staffEarningOptions.find(
            (option) => option?.earningCodeId === defaultId,
          );

          if (matchedDefault) {
            earningCodeValue = matchedDefault.value;
          }
        }

        if (!existingVerification?.earningCode) {
          existingVerification['earningCode'] = earningCodeValue;
        }

        // If exists, keep all existing data, otherwise create new
        const staffVerification = existingVerification || {
          staffName: staff.staffName,
          staffId: staff.id,
          isCompleted: false,
          startTime: startDateTime,
          endTime: endDateTime,
          earningCode: earningCodeValue,
          signature: '',
          location: {
            latitude: 0,
            longitude: 0,
          },
        };

        // Fetch earning codes for new staff
        if (!existingVerification) {
          fetchEarningCodes(staff.id);
        } else if (!earningCodesMap[staff.id]) {
          // Also fetch if earning codes not already loaded
          fetchEarningCodes(staff.id);
        }

        return staffVerification;
      });

      setValue('verification.staffVerifications', updatedVerifications, {
        shouldDirty: false,
        shouldValidate: false,
      });
    }
  }, [
    earningCodesMap,
    defaultEarningCodes,
    staffNames,
    mode,
    getValues,
    setValue,
    appointment,
  ]);

  // handle Client Changes and load default verification data
  useEffect(() => {
    if (mode === 'edit' && isInitialDataSetRef.current) {
      const clientNamesKey = clientNames
        ?.map((c) => c.id)
        ?.sort()
        ?.join(',');

      // Skip if same clients
      if (previousClientNamesRef.current === clientNamesKey) {
        return;
      }

      previousClientNamesRef.current = clientNamesKey;

      const sortedClientNames =
        clientNames &&
        [...clientNames].sort((a, b) =>
          a.clientName.localeCompare(b.clientName),
        );

      // Get all existing verifications
      const existingVerifications = getValues(
        'verification.clientVerifications',
      );

      // Create a new array preserving existing verifications and adding new ones
      const updatedVerifications = sortedClientNames?.map((client) => {
        // Find existing verification for this client by clientId
        const existingVerification = existingVerifications.find(
          (verification) => verification?.clientId === client.id,
        );

        // If exists, keep all existing data, otherwise create new
        return (
          existingVerification || {
            clientName: client.clientName,
            clientId: client.id,
            isNoShow: false,
            signature: '',
          }
        );
      });

      // Force update by creating a completely new array reference
      const newVerifications = updatedVerifications?.map((v) => ({ ...v }));

      setValue('verification.clientVerifications', newVerifications, {
        shouldDirty: false,
        shouldValidate: false,
      });
    }
  }, [clientNames, mode, getValues, setValue, appointment, fetchEarningCodes]);

  return {
    earningCodesMap,
  };
};
