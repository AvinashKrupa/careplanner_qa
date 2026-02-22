import { Fragment, type FC } from 'react';
import { Dialog, DialogContent, DialogHeader } from '@/components/ui/dialog';
import type { CalendarAppointment } from '../../eventTypes';
import EventCard from '../Scheduler/Events/EventCard';
import { formatFullDate, formatTimeAMPM } from '../../utils/calendar.utils';

interface ShowMoreAppointmentDialogProps {
  isOpen: boolean;
  onClose: () => void;
  appointments: CalendarAppointment[] | null;
}

export const ShowMoreAppointmentDialog: FC<ShowMoreAppointmentDialogProps> = ({
  isOpen,
  onClose,
  appointments,
}) => {
  if (!isOpen || !appointments) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[541px]">
        <DialogHeader className="border-b border-cpl-secondary-light-grey pb-3">
          <h2 className="text-[17px] font-semibold text-cpl-secondary-light-blue">
            {formatFullDate(new Date(appointments[0].start))}
          </h2>
        </DialogHeader>

        <div className="max-h-[60vh] overflow-y-auto pr-2 scrollbar-hide">
          <div className="space-y-4">
            {appointments.length ? (
              <div className="grid grid-cols-[min-content_1fr] gap-4 items-start">
                {appointments.map((appointment) => (
                  <Fragment key={appointment.appointmentId}>
                    <div className="text-black font-medium text-xs whitespace-nowrap pt-1">
                      {formatTimeAMPM(new Date(appointment?.start))}
                    </div>

                    <EventCard event={appointment} />
                  </Fragment>
                ))}
              </div>
            ) : (
              <div className="text-gray-500 py-4">No Appointments Found</div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ShowMoreAppointmentDialog;
