import { NonServiceIcon, ServiceIcon } from '@nds/icon-library';
import { ReactNode } from 'react';
import { AppointmentVisualInfo } from '../eventTypes';

export const formatDayHeader = (arg: {
  date: Date;
  isToday: boolean;
}): ReactNode => {
  const date = arg.date;
  const weekday = date.toLocaleDateString('en-US', {
    weekday: 'short',
  });
  const day = date.getDate().toString().padStart(2, '0');
  return (
    <div className="flex gap-1 items-center text-xs font-bold">
      <div>{weekday}</div>
      <div> | </div>
      <div
        className={`${arg.isToday ? 'bg-cpl-primary-blue px-[2.4px] py-[1.2px] rounded-[4px] text-white' : ''}`}
      >
        {day}
      </div>
    </div>
  );
};

export const getRandomAppointmentStatus = (
  appointmentType: string,
): AppointmentVisualInfo => {
  const statuses: AppointmentVisualInfo[] = [
    //   {
    //     type: 'success',
    //     icon: appointmentType === 'Non-Service' ? NonServiceIcon : ServiceIcon,
    //     iconColor: 'var(--color-cpl-success)',
    //     description: 'Appointment done with success',
    //     backgroundColor: 'var(--color-cpl-appointment-bg-light-blue)', // Tailwind green-100
    //   },
    //   {
    //     type: 'pending',
    //     icon: appointmentType === 'Non-Service' ? NonServiceIcon : ServiceIcon,
    //     iconColor: 'var(--color-cpl-primary-greyish-blue)',
    //     description: 'Appointment pending / half done',
    //     backgroundColor: `repeating-linear-gradient(
    //   160deg,
    //   var(--color-cpl-secondary-light-blue-bg),
    //   var(--color-cpl-secondary-light-blue-bg) 8px,
    //   var(--color-cpl-primary-blue) 8px,
    //   var(--color-cpl-primary-blue) 9px
    // ) !important`,
    //   },
    {
      type: 'notStarted',
      icon: appointmentType === 'Non-Service' ? NonServiceIcon : ServiceIcon,
      iconColor: 'var(--color-cpl-primary-greyish-blue)',
      description: 'Appointment not started',
      borderColor: 'var(--color-cpl-light-blue)',
    },
    // {
    //   type: 'withErrors',
    //   icon: appointmentType === 'Non-Service' ? NonServiceIcon : ServiceIcon,
    //   iconColor: 'var(--color-cpl-error)',
    //   description: 'Appointment having errors',
    //   backgroundColor: 'var(--color-cpl-appointment-bg-light-blue)',
    // },
  ];

  const randomIndex = Math.floor(Math.random() * statuses.length);

  return statuses[randomIndex];
};

export const isUnavailableStaffs = (
  staffs?: Array<{ staffId?: string | number | null }>,
): boolean => {
  if (!staffs || staffs.length === 0) return false;

  const validStaffCount = staffs.filter((staff) =>
    Boolean(staff?.staffId),
  ).length;

  return validStaffCount === 0;
};
