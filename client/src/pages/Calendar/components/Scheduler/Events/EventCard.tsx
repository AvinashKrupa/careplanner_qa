import { IEventcardProps } from '@/pages/Calendar/eventTypes';
import { ServiceIcon } from '@nds/icon-library';
import { ReactNode } from 'react';

const EventCard = ({ event }: IEventcardProps): ReactNode => {
  const { extendedProps } = event;
  const IconComponent = extendedProps?.status?.icon;

  return (
    <div
      className={`event-card overflow-hidden w-full h-full flex rounded-sm cursor-pointer`}
      style={{
        border: `1px solid ${extendedProps?.borderColor}`,
      }}
    >
      <div
        className={`event-icon-section p-1 min-h-full`}
        style={{
          background: extendedProps?.status?.backgroundColor || 'transparent',
          ...(extendedProps?.status?.borderColor?.length && {
            borderRight: `1px solid ${extendedProps?.status?.borderColor}`,
          }),
        }}
      >
        {IconComponent ? (
          <IconComponent
            width={24}
            height={24}
            color={extendedProps.status.iconColor}
          />
        ) : (
          <ServiceIcon
            width={24}
            height={24}
            color="var(--color-cpl-primary-greyish-blue)"
          />
        )}
      </div>
      <div className="p-1 text-[10px] text-cpl-primary-dark-greyish-blue font-bold">
        <div>{event.appointmentName ?? extendedProps.appointmentName}</div>
        <div className="font-[500]">{extendedProps?.timeLabel}</div>
      </div>
    </div>
  );
};

export default EventCard;
