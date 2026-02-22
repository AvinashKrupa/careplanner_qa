import { addHours, startOfDay } from 'date-fns';
import { CalendarAppointment, CalendarResource } from './eventTypes';
import { generateColor } from './utils/color.utils';

export const people = [
  { name: 'Alice', color: '#026573' },
  { name: 'Bob', color: '#612655' },
  { name: 'Charlie', color: '#442A54' },
  { name: 'David', color: '#C31736' },
  { name: 'Eve', color: '#659962' },
];

// Define your array
const appointmentTypes = ['service', 'non-service', 'unavailable', 'drivetime'];

// Function to get a random element from the array
function getRandomAppointmentType(): string {
  const randomIndex = Math.floor(Math.random() * appointmentTypes.length);
  return appointmentTypes[randomIndex];
}

export const generateEvents = (eventCount: number): CalendarAppointment[] => {
  const events = [];
  const startDate = new Date(2025, 1, 1);
  const endDate = new Date(2025, 2, 28);

  for (let i = 0; i < eventCount; i++) {
    const personIndex = i % people.length;
    const person = people[personIndex];

    const randomDay = new Date(
      startDate.getTime() +
        Math.random() * (endDate.getTime() - startDate.getTime()),
    );

    const hour = Math.floor(Math.random() * 10) + 8;
    const duration = Math.floor(Math.random() * 2) + 1;

    const start = new Date(randomDay);
    start.setHours(hour, 0, 0);

    const end = new Date(start);
    end.setHours(start.getHours() + duration);

    events.push({
      appointmentId: `${i + 1}`,
      startDateTime: start,
      endDateTime: end,
      title: `Event ${i + 1}`,
      backgroundColor: generateColor(person.name), // Assign background color from person
      staffId: person.name,
      appointmentType: getRandomAppointmentType(),
    } as CalendarAppointment);
  }
  return events;
};

export const generateDummyEventsFromIds = (
  eventIds: string[],
): CalendarAppointment[] => {
  const today = startOfDay(new Date());
  const colors = people.map((p) => p.color);

  return eventIds.map((id, index) => {
    // Start at 9 AM and add 1 hour for each event
    const startDate = addHours(today, 9 + index);
    const endDate = addHours(startDate, 1);

    return {
      appointmentId: id,
      title: `Appointment ${id}`,
      startDateTime: startDate,
      endDateTime: endDate,
      appointmentType: appointmentTypes[index % appointmentTypes.length],
      resourceId: people[index % people.length].name,
    };
  });
};

export const generateResources = (): CalendarResource[] => {
  return people.map((person) => {
    return {
      id: person.name,
      title: person.name,
      color: person.color,
    };
  }) as CalendarResource[];
};
