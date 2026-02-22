import {
  BreakTimeIcon,
  DriveIcon,
  RecurringIcon,
  ServiceIcon,
} from '@nds/icon-library';
import { IEventMiniCardProps } from '../types';
import AppointmentTitle from '@/components/common/AppointmentTitle';
import { ReactElement } from 'react';

const EventTooltip = ({ event }: IEventMiniCardProps): ReactElement => {
  const { extendedProps } = event;
  const IconComponent = extendedProps?.status?.icon;
  return (
    <div
      className={`w-full h-full rounded-[4px] outline-0 cursor-pointer bg-white p-0.5`}
      style={{ border: `1px solid ${extendedProps?.borderColor}` }}
    >
      <div
        className={`min-h-full flex items-center gap-1`}
        style={{
          background: extendedProps?.status?.backgroundColor || 'transparent',
        }}
      >
        {extendedProps?.appointmentType === 'Drive Time' ? (
          <DriveIcon
            width={17}
            height={18}
            color={extendedProps.status.iconColor}
          />
        ) : extendedProps?.appointmentType === 'Break Time' ? (
          <BreakTimeIcon
            width={17}
            height={18}
            color={extendedProps.status.iconColor}
          />
        ) : IconComponent ? (
          <IconComponent
            width={17}
            height={18}
            color={extendedProps.status.iconColor}
          />
        ) : (
          <ServiceIcon
            width={17}
            height={18}
            color="color-cpl-primary-greyish-blue"
          />
        )}
        {extendedProps?.isRepeat ? (
          <RecurringIcon
            width={13}
            height={13}
            color="var(--color-cpl-primary-blue)"
          />
        ) : null}
      </div>

      <div
        className={`w-full text-cpl-primary-dark-greyish-blue font-bold flex-col overflow-hidden`}
      >
        <AppointmentTitle
          appointmentName={
            event?.appointmentName ?? extendedProps?.appointmentName
          }
        />
      </div>
      <div className="text-cpl-primary-greyish-blue text-[10px] font-medium truncate">
        {extendedProps?.timeLabel}
      </div>
    </div>
  );
};

export default EventTooltip;
