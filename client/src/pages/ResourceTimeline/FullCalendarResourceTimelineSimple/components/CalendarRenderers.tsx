import {
  InfoIcon,
  TeamsIcon,
  UserIcon,
  UsersIcon,
  XSquareIcon,
} from '@nds/icon-library';
import TimelineEvent from './TimelineEvent';

// Define prop types for better type safety
interface EventRenderInfo {
  event: {
    title: string;
    start: Date | null;
    end: Date | null;
    extendedProps?: Record<string, any>;
    [key: string]: any;
  };
  timeText: string;
  [key: string]: any;
}

interface ResourceRenderInfo {
  resource: {
    title: string;
    id: string;
    businessHours?: {
      startTime: string;
      endTime: string;
    };
    extendedProps?: {
      type?: 'Staff' | 'Client';
      color?: string;
      [key: string]: any;
    };
    [key: string]: any;
  };
  [key: string]: any;
}

/**
 * EventContent - Component for rendering FullCalendar events
 */
export const EventContent = ({
  info,
}: {
  info: EventRenderInfo;
}): JSX.Element => {
  const { event } = info;

  return <TimelineEvent event={event} />;
};

/**
 * ResourceLabelContent - Component for rendering FullCalendar resource labels
 */
export const ResourceLabelContent = ({
  info,
  deselectResource,
}: {
  info: ResourceRenderInfo;
  deselectResource: (resource) => void;
}): JSX.Element => {
  const { resource } = info;

  // Get resource type for displaying the appropriate icon
  const resourceType = resource?.extendedProps?.type || 'Client';

  // Determine icon based on resource type
  let ResourceIcon;
  switch (resourceType) {
    case 'Staff':
      ResourceIcon = UsersIcon;
      break;
    case 'Client':
      ResourceIcon = UserIcon;
      break;

    default:
      ResourceIcon = TeamsIcon;
  }

  return (
    <div className="flex w-full ">
      {/* Left Section - Icon + Name */}
      <div className="flex items-center gap-2 min-w-0">
        {/* Icon */}
        <div className="flex-shrink-0 bg-gray-100 rounded-full p-1">
          <ResourceIcon
            width={16}
            height={16}
            color="var(--color-cpl-primary-dark-greyish-blue)"
          />
        </div>
        {/* Resource Name */}
        <div className="font-medium text-sm truncate text-cpl-text-dark">
          {resource.title}
        </div>
        {/* Info Icon */}
        <button className="color-cpl-text-dark">
          <InfoIcon height={14} width={14} />
        </button>
      </div>
      {/* Right Section - Info & Close aligned to right */}
      <div className="flex items-center gap-2  ml-auto">
        {/* Close Button */}
        <button
          className="color-cpl-secondary-grey-very-dark"
          onClick={() => deselectResource(resource.id)}
        >
          <XSquareIcon height={18} width={18} />
        </button>
      </div>
    </div>
  );
};

/**
 * Calendar renderers for FullCalendar
 *
 * These are the renderer functions that get passed to FullCalendar component.
 * They take the info object from FullCalendar and render our custom components.
 */
export const CalendarRenderers = {
  eventContent: (info: EventRenderInfo) => <EventContent info={info} />,
  resourceLabelContent: (info: ResourceRenderInfo, deselectResource) => (
    <ResourceLabelContent info={info} deselectResource={deselectResource} />
  ),
};
