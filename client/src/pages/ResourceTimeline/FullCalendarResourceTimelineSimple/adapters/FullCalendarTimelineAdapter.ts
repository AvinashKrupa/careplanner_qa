import { Resource, ResourceOption } from '../eventManagement';

export class FullCalendarTimelineAdapter {
  static adaptResources(resources: ResourceOption[]): Resource[] {
    return (
      resources && resources.map(FullCalendarTimelineAdapter.adaptResource)
    );
  }
  static adaptResource(event: ResourceOption): Resource {
    return {
      id: event.id,
      title: event.label,
      eventColor: event.color,
      extendedProps: {
        type: event.type,
      },
    };
  }
}
