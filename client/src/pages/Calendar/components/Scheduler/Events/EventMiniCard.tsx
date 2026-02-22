import {
  ServiceIcon,
  DriveIcon,
  CrossIconDocumentIcon,
  BreakTimeIcon,
} from '@nds/icon-library';
import AppointmentTitle from '@/components/common/AppointmentTitle';
import { IEventMiniCardProps } from '../types';
import { ReactNode, memo, useMemo } from 'react';
import { IgetIconStyleByDuration } from '@/pages/Calendar/eventTypes';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import EventTooltip from './EventTooltip';
import UnavailableIcon from '@/icons/UnavailableIcon';
import { isUnavailableStaffs } from '@/pages/Calendar/utils/calenderEvents.utils';

/* ---------------- ICON STYLE UTILITY ---------------- */

const getIconStyleByDuration = (
  duration: number = 60,
): IgetIconStyleByDuration => {
  if (duration < 15)
    return { iconSize: 14, iconPadding: '0', fontSize: '6px', isShort: true };
  else if (duration === 15)
    return { iconSize: 14, iconPadding: '0', fontSize: '7px', isShort: true };
  else if (duration <= 30)
    return {
      iconSize: 21,
      iconPadding: '2px',
      fontSize: '10px',
      isShort: true,
    };

  return { iconSize: 21, iconPadding: '4px', fontSize: '10px', isShort: false };
};

/* ---------------- COMPONENT ---------------- */

const EventMiniCard = ({
  event,
  duration = 60,
  actions,
  onOpenMoreEvents,
  onEventClick,
}: IEventMiniCardProps): ReactNode => {
  const { extendedProps } = event;

  /* 🎯 Memoised style based on duration */
  const iconStyle = useMemo(() => getIconStyleByDuration(duration), [duration]);

  const { iconSize, iconPadding, fontSize, isShort } = iconStyle;

  const isPartiallyCompleted =
    extendedProps?.appointmentStatus === 'Partially Completed';
  const isCompleted = extendedProps?.appointmentStatus === 'Completed';

  /* 🎨 Memoised left panel style */
  const leftStyle = useMemo(() => {
    const base: React.CSSProperties = {
      background: extendedProps?.status?.backgroundColor || 'transparent',
      padding: iconPadding,
    };

    if (extendedProps?.status?.borderColor) {
      base.borderRight = `1px solid ${extendedProps.status.borderColor}`;
    }

    if (isPartiallyCompleted) {
      base.backgroundImage = `repeating-linear-gradient(
        160deg,
        var(--color-cpl-secondary-light-blue-bg),
        var(--color-cpl-secondary-light-blue-bg) 4px,
        var(--color-cpl-primary-blue) 5px,
        var(--color-cpl-primary-blue) 5px
      )`;
    }

    if (isCompleted) {
      base.background = 'var(--color-cpl-secondary-light-blue-bg)';
      base.backgroundImage = 'none';
    }

    return base;
  }, [extendedProps?.status, iconPadding, isPartiallyCompleted, isCompleted]);

  /* 🎯 Icon color logic */
  const iconColor = isUnavailableStaffs(extendedProps?.staffs)
    ? 'var(--color-cpl-error-secondary)'
    : extendedProps?.status?.iconColor;

  /* 🧠 Icon resolver */
  const Icon = useMemo(() => {
    switch (extendedProps?.appointmentType) {
      case 'Break Time':
        return BreakTimeIcon;
      case 'Drive Time':
        return DriveIcon;
      case 'Unavailable':
        return UnavailableIcon;
      default:
        return extendedProps?.status?.icon || ServiceIcon;
    }
  }, [extendedProps?.status?.icon, extendedProps?.appointmentType]);

  const shouldShowTooltip = useMemo(
    () => duration <= 15 || extendedProps?.overlapCount >= 1,
    [duration, extendedProps?.overlapCount],
  );

  /* ---------------- CARD UI ---------------- */

  const card = (
    <div
      className={`${
        extendedProps?.overlapCount && extendedProps?.isLastVisible
          ? 'flex gap-0.5 w-full'
          : 'w-full'
      }`}
      style={{ fontSize }}
    >
      <div
        className="event-card overflow-hidden w-full h-full flex rounded-[4px] cursor-pointer bg-white transition hover:shadow-lg"
        style={{ border: `1px solid ${extendedProps?.borderColor}` }}
        onClick={onEventClick ? () => onEventClick(event) : undefined}
      >
        {/* LEFT ICON */}
        <div
          className="event-icon-section min-h-full flex flex-col items-center justify-between relative"
          style={leftStyle}
        >
          <Icon width={iconSize} height={iconSize} color={iconColor} />
          {extendedProps?.isCancel && (
            <div className="absolute flex items-center justify-center h-2 w-2 top-0.5 right-0.5 rounded-full bg-red-500">
              <CrossIconDocumentIcon width="4px" height="4px" color="white" />
            </div>
          )}
        </div>

        {/* RIGHT CONTENT */}
        <div
          className={`w-full text-cpl-primary-dark-greyish-blue font-bold flex-col overflow-hidden ${
            actions ? 'p-1' : `pl-1 ${duration <= 15 ? '' : 'py-0.5'}`
          }`}
          style={{ fontSize }}
        >
          <AppointmentTitle
            appointmentName={
              event?.appointmentName ?? extendedProps?.appointmentName
            }
            duration={duration}
            fontSize={fontSize}
            striked={extendedProps?.isCancel}
          />
          {!isShort && (
            <div className="flex justify-between items-center w-full">
              <div className="text-cpl-primary-greyish-blue text-[10px] font-medium truncate">
                {extendedProps?.timeLabel}
              </div>
              {actions ? actions : null}
            </div>
          )}
        </div>
      </div>

      {/* OVERLAP BUTTON */}
      {extendedProps?.overlapCount && extendedProps?.isLastVisible && (
        <button
          type="button"
          className="flex items-center justify-center w-5 h-full border rounded-xs font-bold text-[8px] bg-cpl-secondary-grey-mediem p-1"
          onClick={() =>
            onOpenMoreEvents(extendedProps?.allAppointmentsInGroup)
          }
        >
          <span className="text-cpl-text-medium-dark">
            +{extendedProps?.overlapCount}
          </span>
        </button>
      )}
    </div>
  );

  /* ---------------- TOOLTIP ---------------- */

  return shouldShowTooltip ? (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>{card}</TooltipTrigger>
        <TooltipContent side="bottom">
          <EventTooltip event={event} />
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  ) : (
    card
  );
};

export default memo(EventMiniCard);
