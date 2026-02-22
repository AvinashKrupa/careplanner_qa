import { ReactElement, useEffect, useState } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import StaffVerificationComponent from './StaffVerificationComponent';
import ClientVerificationComponent from './ClientVerificationComponent';
import { AddCircleIcon, RemoveCircleIcon } from '@nds/icon-library';
import CompleteAndSignedComponent from './CompleteAndSignedComponent';
import { useFieldArray, useFormContext } from 'react-hook-form';
import SignIcon from '@/icons/SignIcon';
import { useVerificationData } from '@/hooks/useVerificationData';
import { AppointmentFormValues, ISelectOption } from '../../types';
import { CalendarAppointment } from '@/pages/Calendar/eventTypes';
import {
  PermissionLevel,
  usePermissions,
} from '@/pages/Calendar/contextProvider/PermissionProvider';
import { Permissions } from '@/lib/permissions';

interface VerificationContentProps {
  mode: 'edit' | 'create';
  appointment: CalendarAppointment | null;
  appointmentVerificationData: AppointmentFormValues['verification'];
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

const VerificationContent = ({
  mode,
  appointment,
  appointmentVerificationData,
  earningCodesMap,
  setEarningCodesMap,
}: VerificationContentProps): ReactElement => {
  const {
    getValues,
    control,
    formState: { errors },
    setValue,
  } = useFormContext<AppointmentFormValues>();

  const staffNames = getValues('appointmentInfo.staffName');
  const clientNames = getValues('appointmentInfo.client');

  // Use verification data hook
  const { earningCodesMap: earningCodesMapUpdated } = useVerificationData({
    mode,
    appointment,
    staffNames,
    clientNames,
    setValue,
    getValues,
    appointmentVerificationData,
    earningCodesMap,
    setEarningCodesMap,
  });

  const loggedInUserId = sessionStorage.getItem('userId');

  const { resolveStaffPermission } = usePermissions();

  const { fields: staffsFields } = useFieldArray({
    control,
    name: 'verification.staffVerifications',
  });

  const { fields: clientFields } = useFieldArray({
    control,
    name: 'verification.clientVerifications',
  });

  const [staffOpen, setStaffOpen] = useState<string | undefined>(undefined);
  const [clientOpen, setClientOpen] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!staffOpen && staffNames?.length === 1) {
      setStaffOpen(staffNames[0]?.id);
    }
  }, [staffNames]);

  useEffect(() => {
    if (clientNames?.length === 1) {
      setClientOpen(clientNames[0]?.id);
    }
  }, [clientNames]);

  return (
    <div className="flex w-full">
      {staffsFields?.length ? (
        <div className={`p-4 ${clientFields?.length ? 'w-[60%]' : 'w-full'}`}>
          <h3 className="text-sm text-cpl-text-dark font-semibold">
            Staff Verification
          </h3>
          <Accordion
            type="single"
            collapsible
            value={staffOpen}
            onValueChange={(value?: string) => {
              if (value !== staffOpen) {
                setStaffOpen(value || undefined);
              }
            }}
            className="mt-4 w-full"
          >
            {staffsFields.map((staff, index) => {
              const isStaffActive = staffOpen === staff.staffId;

              const isError =
                Object.keys(
                  errors?.verification?.staffVerifications?.[index] || {},
                ).length > 0;

              const staffPermission = resolveStaffPermission({
                staffId: staff.staffId,
                loggedInUserId,
                myPermission: Permissions.VERIFICATION,
                otherPermission: Permissions.OTHER_VERIFICATION,
              });

              if (staffPermission === PermissionLevel.NO_ACCESS) {
                return null;
              }

              return (
                <AccordionItem
                  key={staff.id}
                  value={staff.staffId}
                  open={staffOpen}
                  className="border-b border-cpl-secondary-light-grey"
                >
                  <AccordionTrigger
                    hideIcon
                    anotherActions={
                      <CompleteAndSignedComponent
                        id={staff.staffId}
                        isActive={isStaffActive}
                        namePrefix={`verification.staffVerifications.${index}`}
                        errors={errors.verification?.isCompleted}
                      />
                    }
                    className={`text-[13px] font-semibold ${
                      isError ? 'text-cpl-error-secondary' : ''
                    } ${isStaffActive ? 'text-cpl-primary-blue' : ''}`}
                  >
                    {isStaffActive ? (
                      <RemoveCircleIcon
                        width={16}
                        height={16}
                        fillColor="var(--color-cpl-primary-blue)"
                      />
                    ) : (
                      <AddCircleIcon
                        width={16}
                        height={16}
                        fillColor={
                          isError
                            ? 'var(--color-cpl-error-secondary)'
                            : 'var(--color-cpl-primary-greyish-blue)'
                        }
                      />
                    )}
                    {staff.staffName}
                  </AccordionTrigger>
                  <AccordionContent>
                    <StaffVerificationComponent
                      {...staff}
                      errors={errors.verification?.staffVerifications?.[index]}
                      namePrefix={`verification.staffVerifications.${index}`}
                      earningCodes={earningCodesMapUpdated[staff?.staffId]}
                      mode={mode}
                    />
                  </AccordionContent>
                </AccordionItem>
              );
            })}
          </Accordion>
        </div>
      ) : null}

      {clientFields?.length ? (
        <div
          className={`p-4 ${
            staffsFields?.length
              ? 'w-[40%] border-l border-cpl-secondary-light-grey'
              : 'w-full'
          }`}
        >
          <h3 className="text-sm text-cpl-text-dark font-semibold">
            Client Verification
          </h3>
          <Accordion
            type="single"
            collapsible
            className="mt-4"
            value={clientOpen}
            onValueChange={(value?: string) => {
              if (value !== clientOpen) {
                setClientOpen(value);
              }
            }}
          >
            {clientFields.map((client, index: number) => {
              const isClientActive = clientOpen === client?.clientId;
              const isError =
                Object.keys(
                  errors?.verification?.clientVerifications?.[index] || {},
                ).length > 0;

              return (
                <AccordionItem
                  key={client.id}
                  value={client.clientId}
                  open={clientOpen}
                  className="border-b border-cpl-secondary-light-grey last:border-0"
                >
                  <AccordionTrigger
                    hideIcon
                    anotherActions={
                      <SignIcon
                        width={20}
                        height={20}
                        color={
                          client?.signature
                            ? 'var(--color-cpl-success)'
                            : 'var(--color-cpl-text-medium-dark)'
                        }
                        fillColor={
                          client?.signature ? 'var(--color-cpl-success)' : ''
                        }
                      />
                    }
                  >
                    {isClientActive ? (
                      <RemoveCircleIcon
                        width={16}
                        height={16}
                        fillColor="var(--color-cpl-primary-blue)"
                      />
                    ) : (
                      <AddCircleIcon
                        width={16}
                        height={16}
                        fillColor={
                          isError
                            ? 'var(--color-cpl-error-secondary)'
                            : 'var(--color-cpl-primary-greyish-blue)'
                        }
                      />
                    )}
                    <span
                      className={`text-[13px] font-medium ${
                        isClientActive ? 'text-cpl-primary-blue' : ''
                      }`}
                    >
                      {client.clientName}
                    </span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <ClientVerificationComponent
                      errors={errors.verification?.clientVerifications?.[index]}
                      namePrefix={`verification.clientVerifications.${index}`}
                      showNoShow={clientFields?.length > 1}
                    />
                  </AccordionContent>
                </AccordionItem>
              );
            })}
          </Accordion>
        </div>
      ) : null}
    </div>
  );
};

export default VerificationContent;
