// src/hooks/useCalendarData.ts
import { useEffect, useState } from 'react';
import { CalendarAppointment, CalendarResource } from '../eventTypes';
import {
  fetchAppointments,
  fetchResources,
} from '../services/appointmentService';

type CalendarData = {
  appointments: CalendarAppointment[];
  loading: boolean;
  error: string;
  setAppointments: (appointments: CalendarAppointment[]) => void;
};

export function useCalendarData(): CalendarData {
  const [appointments, setAppointments] = useState<CalendarAppointment[]>([]);
  const [resources, setResources] = useState<CalendarResource[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  async function loadData(): Promise<void> {
    try {
      setLoading(true);
      //  const appointmentData = await fetchAppointments();
      const resourceData = await fetchResources();
      // setAppointments(appointmentData?.data);
      setResources(resourceData);
    } catch (err) {
      console.error(err);
      setError('Failed to load calendar data');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  return { appointments, resources, loading, error, setAppointments };
}
