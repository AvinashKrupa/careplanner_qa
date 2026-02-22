import { useEffect, useRef, useState } from 'react';
import {
  AppointmentFormValues,
  ISelectOption,
} from '@/pages/Calendar/components/AppointmentDialog/types';
import { convertToBase64 } from '@/pages/Calendar/components/AppointmentDialog/utils';
import { IEarningDetails } from '@/pages/Calendar/components/User/types';
import { getUploadedDocument } from '@/pages/Calendar/services/appointmentService';
import { sanitizeTime, toLocal } from '@/utils/dateUtils';

export interface UseVerificationLoaderReturn {
  earningCodesMap: Record<
    string,
    Array<ISelectOption & { earningCodeId: string }>
  >;
  setEarningCodesMap: React.Dispatch<
    React.SetStateAction<
      Record<string, Array<ISelectOption & { earningCodeId: string }>>
    >
  >;
  appointmentVerificationData: AppointmentFormValues['verification'] | null;
}

const useVerificationLoader = ({
  mode,
  appointment,
  getAppointmentVerificationLocal,
  getEarningCodeByStaffIdLocal,
}): UseVerificationLoaderReturn => {
  const initialized = useRef(false);
  const [appointmentVerificationData, setAppointmentVerificationData] =
    useState<AppointmentFormValues['verification']>(null);
  const [earningCodesMap, setEarningCodesMap] = useState({});

  useEffect(() => {
    if (mode !== 'edit' || !appointment?.appointmentId || initialized.current) {
      return;
    }

    // 🔁 MOVE your existing loadVerificationData logic here (unchanged)
    const loadVerificationData = async (): Promise<void> => {
      try {
        initialized.current = true;
        // Fetch verification data
        const verificationData = await getAppointmentVerificationLocal(
          appointment.appointmentId,
        );
        if (!verificationData) return;

        // Map staff verifications first
        const staffVerifications = await Promise.all(
          verificationData?.staffDetails.map(async (staff) => {
            let signatureBase64 = '';
            try {
              if (staff?.appointmentverificationstaffid) {
                const signatureResp = await getUploadedDocument(
                  staff.appointmentverificationstaffid,
                );
                if (signatureResp) {
                  signatureBase64 = await convertToBase64(signatureResp);
                }
              }
            } catch (error) {
              console.warn(
                `Failed to load staff signature for ${staff.staffName}:`,
                error,
              );
            }

            return {
              staffName: staff.staffName,
              staffId: staff?.staffId,
              isCompleted: staff?.isCompleted ?? false,
              startTime: sanitizeTime(staff?.fromTime)
                ? toLocal(staff?.fromTime)
                : appointment?.startDateTime,
              endTime: sanitizeTime(staff?.endTime)
                ? toLocal(staff?.endTime)
                : appointment?.endDateTime,
              earningCode: staff?.earningCodeId || '',
              signature: signatureBase64,
              staffverificationid: staff?.appointmentverificationstaffid || '',
              location: {
                latitude: staff?.location?.latitude || 0,
                longitude: staff?.location?.longitude || 0,
              },
            };
          }),
        );

        // Map client verifications with error handling for signatures
        const clientVerifications = await Promise.all(
          verificationData?.clientDetails.map(async (client) => {
            let signatureBase64 = '';
            try {
              if (client?.appointmentverificationclientid) {
                const signatureResp = await getUploadedDocument(
                  client.appointmentverificationclientid,
                );
                if (signatureResp) {
                  signatureBase64 = await convertToBase64(signatureResp);
                }
              }
            } catch (error) {
              console.warn(
                `Failed to load client signature for ${client.clientName}:`,
                error,
              );
            }

            return {
              clientName: client?.clientName,
              clientId: client?.clientId,
              isNoShow: false,
              signature: signatureBase64,
              clientverificationid:
                client?.appointmentverificationclientid || '',
            };
          }),
        );

        // 🔹 Fetch earning codes in parallel
        const uniqueStaffIds = Array.from(
          new Set(
            staffVerifications
              .filter((staff) => staff.staffId)
              .map((staff) => staff.staffId!),
          ),
        );

        const earningCodesResults = await Promise.all(
          uniqueStaffIds.map(async (staffId) => {
            const [staffEarningCodes] =
              await getEarningCodeByStaffIdLocal(staffId);
            const options =
              staffEarningCodes?.earningDetails?.map(
                (code: IEarningDetails) => ({
                  label: code?.earningCode,
                  value: code?.id,
                  earningCodeId: code?.earningCodeId,
                }),
              ) || [];
            return [staffId, options] as [string, ISelectOption[]];
          }),
        );

        const newEarningCodesMap = Object.fromEntries(earningCodesResults);
        setEarningCodesMap(newEarningCodesMap);

        const mappedStaffVerifications = staffVerifications.map((staff) => ({
          ...staff,
          earningCode:
            staff.earningCode ||
            // newEarningCodesMap[staff.staffId!]?.[0]?.value ||
            '',
        }));

        setAppointmentVerificationData({
          staffVerifications: mappedStaffVerifications,
          clientVerifications: clientVerifications,
        });
      } catch (error) {
        console.error('Error loading verification data:', error);
      }
    };

    loadVerificationData();
  }, [mode, appointment?.appointmentId]);

  return {
    earningCodesMap,
    setEarningCodesMap,
    appointmentVerificationData,
  };
};

export default useVerificationLoader;
