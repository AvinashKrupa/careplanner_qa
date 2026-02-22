import { ServiceIcon, BreakTimeIcon } from '@nds/icon-library';
import { ReactNode } from 'react';
import { IgetIconStyleByDuration } from '@/pages/Calendar/eventTypes';
import AppointmentTitle from '@/components/common/AppointmentTitle';

// Utility to get icon size and padding based on duration
const getIconStyleByDuration = (
  duration: number = 60,
): IgetIconStyleByDuration => {
  if (duration < 15) {
    return { iconSize: 14, iconPadding: '0', fontSize: '7px', isShort: true };
  } else if (duration === 15) {
    return { iconSize: 14, iconPadding: '0', fontSize: '8px', isShort: true };
  } else if (duration > 15 && duration <= 30) {
    return {
      iconSize: 21,
      iconPadding: '2px',
      fontSize: '10px',
      isShort: true,
    };
  } else if (duration > 30) {
    return {
      iconSize: 21,
      iconPadding: '4px',
      fontSize: '10px',
      isShort: false,
    };
  }
  // Default fallback
  return { iconSize: 18, iconPadding: '4px', fontSize: '10px', isShort: false };
};

const TimelineEvent = ({
  event,
  duration = 60,
  onEventClick,
}: any): ReactNode => {
  const { extendedProps } = event;
  const IconComponent = extendedProps?.status?.icon;
  const { iconSize, iconPadding, fontSize } = getIconStyleByDuration(duration);

  return (
    <div
      className="w-full"
      style={{
        fontSize,
      }}
    >
      <div
        className={`event-card overflow-hidden w-full h-full flex rounded-[4px] outline-0 cursor-pointer bg-white transition-all duration-300 hover:shadow-lg mt-[3px]`}
        style={{
          border: `1px solid ${extendedProps?.borderColor}`,
        }}
        onClick={onEventClick ? (): void => onEventClick(event) : undefined}
      >
        <div
          className={`event-icon-section min-h-full flex flex-col justify-between`}
          style={{
            background: extendedProps?.status?.backgroundColor || 'transparent',
            ...(extendedProps?.status?.borderColor?.length && {
              borderRight: `1px solid ${extendedProps?.status?.borderColor}`,
            }),
            padding: iconPadding,
          }}
        >
          {extendedProps?.appointmentType === 'Break Time' ? (
            <BreakTimeIcon
              width={iconSize}
              height={iconSize}
              color={extendedProps.status.iconColor}
            />
          ) : IconComponent ? (
            <IconComponent
              width={iconSize}
              height={iconSize}
              color={extendedProps.status.iconColor}
            />
          ) : (
            <ServiceIcon
              width={iconSize}
              height={iconSize}
              color="color-cpl-primary-greyish-blue"
            />
          )}
        </div>
        <div
          className={`w-full text-cpl-primary-dark-greyish-blue font-bold  flex-col overflow-hidden pl-[2px]`}
          style={{ fontSize }}
        >
          <AppointmentTitle
            appointmentName={
              event?.appointmentName ?? extendedProps?.appointmentName
            }
            duration={duration}
          />
        </div>
      </div>
    </div>
  );
};

export default TimelineEvent;
