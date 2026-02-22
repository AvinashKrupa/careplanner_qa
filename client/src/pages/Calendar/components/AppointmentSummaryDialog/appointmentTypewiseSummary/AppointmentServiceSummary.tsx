import {
  CalendarBlankIcon,
  MapPinAreaIcon,
  UserIcon,
  UsersIcon,
} from '@nds/icon-library';
import { formatAppointmentRange } from '../../AppointmentDialog/utils';
import { CalendarAppointment } from '@/pages/Calendar/eventTypes';
import { ReactElement } from 'react';

interface AppointmentServiceSummaryProps {
  appointment: CalendarAppointment;
}

const AppointmentServiceSummary = ({
  appointment,
}: AppointmentServiceSummaryProps): ReactElement => {
  const isServiceType = ['Service', 'Non-Service', 'Appointment'].includes(
    appointment?.appointmentType,
  );
  return (
    <div className="w-full max-w-[519px]">
      <div className="grid grid-cols-2 gap-1">
        <div className="flex gap-1 items-center">
          <div className="">
            <UserIcon
              height={isServiceType ? 12 : 16}
              width={isServiceType ? 12 : 16}
              color="var(--color-cpl-text-medium-dark)"
            />
          </div>
          <div className="flex items-center gap-4 text-xs">
            <div className="text-cpl-text-medium-dark font-medium">Staff</div>
            <div className="font-bold flex items-center gap-2">
              {appointment?.staffs?.[0]?.staffName || 'NA'}
            </div>
          </div>
        </div>

        {appointment?.appointmentType === 'Break Time' ? (
          <div className="flex gap-1 items-center">
            <CalendarBlankIcon
              height={16}
              width={16}
              color="var(--color-cpl-text-medium-dark)"
            />
            <div className="flex items-center gap-4 text-sm font-medium">
              <div className="text-cpl-text-medium-dark">Date</div>
              <div className="text-cpl-text-dark whitespace-nowrap ">
                {formatAppointmentRange(
                  new Date(appointment.startDateTime),
                  new Date(appointment.endDateTime),
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-1">
            <div className="">
              <UsersIcon
                height={12}
                width={12}
                color="var(--color-cpl-text-medium-dark)"
              />
            </div>
            <div className="flex items-center gap-4 text-xs">
              <div className="text-cpl-text-medium-dark">Client</div>
              <div className="font-bold text-cpl-text-dark">
                {appointment?.clients?.[0]?.clientName || 'NA'}
              </div>
            </div>
          </div>
        )}
      </div>

      {['Service', 'Non-Service', 'Appointment'].includes(
        appointment?.appointmentType,
      ) && (
        <div className="grid grid-cols-2 gap-1 mt-2">
          <div className="flex gap-1 items-center">
            <CalendarBlankIcon
              height={12}
              width={12}
              color="var(--color-cpl-text-medium-dark)"
            />
            <div className="flex items-center gap-4 text-xs font-medium">
              <div className="text-cpl-text-medium-dark">Date</div>
              <div className="text-cpl-text-dark">
                {formatAppointmentRange(
                  new Date(appointment.startDateTime),
                  new Date(appointment.endDateTime),
                )}
              </div>
            </div>
          </div>
          <div className="flex gap-1 items-center">
            <MapPinAreaIcon
              height={12}
              width={12}
              color="var(--color-cpl-text-medium-dark)"
            />
            <div className="flex items-center gap-3 text-xs font-medium">
              <div className="text-cpl-text-medium-dark">Location</div>
              <div className="text-cpl-text-dark truncate max-w-[150px]">
                {appointment.location || ' - '}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AppointmentServiceSummary;
