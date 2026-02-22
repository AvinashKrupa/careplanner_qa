import { useMemo } from 'react';
import { PermissionLevel } from '@/pages/Calendar/contextProvider/PermissionProvider';
import {
  AppointmentInfoIcon,
  VerificationIcon,
  DocumentsIcon,
  BillingIcon,
} from '@nds/icon-library';

interface AppointmentTab {
  value: string;
  label: string;
  description: string;
  icon: React.ComponentType<unknown>;
  disabled: boolean;
  hidden?: boolean;
  renderOnAppointmentType?: string[];
}

const useAppointmentTabs = ({
  verificationTabIsDisabled,
  billingTabIsDisabled,
  verificationPermission,
  documentsPermission,
  billingPermission,
}: {
  verificationTabIsDisabled: boolean;
  billingTabIsDisabled: boolean;
  verificationPermission: PermissionLevel;
  documentsPermission: PermissionLevel;
  billingPermission: PermissionLevel;
}): AppointmentTab[] =>
  useMemo(
    () => [
      {
        value: 'appointmentInfo',
        label: 'Appointment Info',
        description: 'Basic appointment details',
        icon: AppointmentInfoIcon,
        disabled: false,
        renderOnAppointmentType: [
          'Service',
          'Non-Service',
          'Break Time',
          'Drive Time',
          'Unavailable',
        ],
      },
      {
        value: 'verification',
        label: 'Verification',
        description: 'Verify Appointment completion',
        icon: VerificationIcon,
        disabled:
          verificationTabIsDisabled ||
          verificationPermission === PermissionLevel.NO_ACCESS,
        hidden: verificationPermission === PermissionLevel.NO_ACCESS,
        renderOnAppointmentType: [
          'Service',
          'Non-Service',
          'Break Time',
          'Drive Time',
        ],
      },
      {
        value: 'documents',
        label: 'Documents',
        description: 'Attach relevant documents',
        icon: DocumentsIcon,
        disabled:
          verificationTabIsDisabled ||
          documentsPermission === PermissionLevel.NO_ACCESS,
        hidden: documentsPermission === PermissionLevel.NO_ACCESS,
        renderOnAppointmentType: [
          'Service',
          'Non-Service',
          'Break Time',
          'Drive Time',
        ],
      },
      {
        value: 'billing',
        label: 'Billing',
        description: 'Billing Information',
        icon: BillingIcon,
        disabled:
          billingTabIsDisabled ||
          billingPermission === PermissionLevel.NO_ACCESS,
        hidden: billingPermission === PermissionLevel.NO_ACCESS,
        renderOnAppointmentType: ['Service', 'Non-Service'],
      },
    ],
    [
      verificationTabIsDisabled,
      billingTabIsDisabled,
      verificationPermission,
      documentsPermission,
      billingPermission,
    ],
  );

export default useAppointmentTabs;
