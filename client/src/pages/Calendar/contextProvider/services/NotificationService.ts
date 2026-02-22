import { Subject } from 'rxjs';
import type { CalendarAppointment } from '../../eventTypes';
import * as signalR from '@microsoft/signalr';
import { generateDummyEventsFromIds } from '../../constants';
import { VITE_APP_NotificationCenterAPI } from '@/config';

export type NotificationAction =
  | { type: 'NEW_APPOINTMENT'; payload: CalendarAppointment[] }
  | { type: 'UPDATE_APPOINTMENT'; payload: CalendarAppointment[] }
  | { type: 'DELETE_APPOINTMENT'; payload: string[] }; // payload is appointmentId

class NotificationService {
  private static instance: NotificationService;
  private connection: signalR.HubConnection | null = null;
  private subject = new Subject<NotificationAction>();

  // Observable that components can subscribe to
  public notifications$ = this.subject.asObservable();

  private constructor() {
    this.initializeSignalRConnection();
  }

  public static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  private async initializeSignalRConnection(): Promise<void> {
    const notificationCenterURL = VITE_APP_NotificationCenterAPI;
    const randomSubscriptionID = 'e88c09bc-a97f-4302-b9b1-5e5adf362a1d';
    try {
      this.connection = new signalR.HubConnectionBuilder()
        .withUrl(
          notificationCenterURL +
            '/notification?subscriptionId=' +
            randomSubscriptionID,
        )
        .withAutomaticReconnect()
        .build();

      // Handle incoming SignalR messages
      this.connection.on('serviceAppointment', (method: string, data: any) => {
        switch (method) {
          case 'addappointment':
            this.notifyNewAppointment(data?.data?.appointmentIds);
            break;
          case 'updateappointment':
            this.notifyUpdatedAppointment(data?.data?.appointmentIds);
            break;
          case 'deleteappointment':
            this.notifyDeletedAppointment(data?.data?.appointmentIds);
            break;
          default:
            console.warn(`Unknown method received: ${method}`);
        }
      });

      await this.connection.start();
      console.log('SignalR Connected');
    } catch (error) {
      console.error('SignalR Connection Failed:', error);
    }
  }

  // Methods to emit different types of notifications
  public notifyNewAppointment(appointments: string[]): void {
    this.subject.next({
      type: 'NEW_APPOINTMENT',
      payload: generateDummyEventsFromIds(appointments),
    });
  }

  public notifyUpdatedAppointment(appointments: string[]): void {
    this.subject.next({
      type: 'UPDATE_APPOINTMENT',
      payload: generateDummyEventsFromIds(appointments),
    });
  }

  public notifyDeletedAppointment(appointments: string[]): void {
    this.subject.next({
      type: 'DELETE_APPOINTMENT',
      payload: appointments,
    });
  }

  // Method to manually close the connection if needed
  public async disconnect(): Promise<void> {
    if (this.connection) {
      try {
        await this.connection.stop();
        console.log('SignalR Disconnected');
      } catch (error) {
        console.error('Error disconnecting from SignalR:', error);
      }
    }
  }
}

// Export a singleton instance
export const notificationService = NotificationService.getInstance();
