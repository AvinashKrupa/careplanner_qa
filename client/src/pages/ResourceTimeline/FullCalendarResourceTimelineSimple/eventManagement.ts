export interface Resource {
  id: string;
  title: string;
  eventColor?: string;
  type?: ResourceType;
  extendedProps: {
    type: ResourceType;
  };
}
export type ResourceType = 'Staff' | 'Client' | 'Teams';

export interface ResourceOption {
  id: string;
  label: string;
  type: ResourceType;
  color?: string;
}

export interface Event {
  id: string;
  title: string;
  start: string;
  end: string;
  resourceId: string;
  color?: string;
  extendedProps?: {
    type?: string;
    description?: string;
  };
}
