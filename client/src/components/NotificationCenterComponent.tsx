import React, { useEffect, useState } from 'react';
import * as signalR from '@microsoft/signalr';
import { MessagePackHubProtocol } from '@microsoft/signalr-protocol-msgpack';

interface NotificationCenterMessage {
  method: string;
  data: any;
}

const NotificationCenterComponent: React.FC = () => {
  const [connection, setConnection] = useState<signalR.HubConnection | null>(
    null,
  );
  const [notificationCenterMessages, setNotificationCenterMessages] = useState<
    NotificationCenterMessage[]
  >([]);

  useEffect(() => {
    // Build the connection
    const notificationCenterURL = import.meta.env
      .VITE_APP_NotificationCenterAPI;
    const randomSubscriptionID = 'e88c09bc-a97f-4302-b9b1-5e5adf362a1d';

    const ncURL =
      notificationCenterURL +
      '/notification?subscriptionId=' +
      randomSubscriptionID;

    console.debug('notificationCenterURL', ncURL);

    const connection = new signalR.HubConnectionBuilder()
      .withUrl(ncURL)
      .withHubProtocol(new MessagePackHubProtocol()) // Use MessagePack Protocol over JSON to reduce size of Data to boost performance!
      .withAutomaticReconnect()
      .build();

    setConnection(connection);
  }, []);

  useEffect(() => {
    if (connection) {
      connection
        .start()
        .then(() => {
          console.log('Connected to Notification Center using MessagePack!');

          connection.on('serviceAppointment', (method: string, data: any) => {
            console.log(
              'Received a Message on the Appointment Service',
              method,
              data,
            );

            setNotificationCenterMessages((prev) => [
              ...prev,
              { method, data },
            ]);
          });
        })
        .catch((error) =>
          console.error(
            'Error establishing connection to Notification Center using MessagePack: ',
            error,
          ),
        );
    }
  }, [connection]);

  return (
    <div>
      {/* <h2>Notifications</h2>
      {notificationCenterMessages.length === 0 ? (
        <p>No notifications received yet.</p>
      ) : (
        <ul>
          {notificationCenterMessages.map(
            (notificationCenterMessage, index) => (
              <li key={index}>
                <strong>{notificationCenterMessage.method}</strong>:{' '}
                {JSON.stringify(notificationCenterMessage.data)}
              </li>
            ),
          )}
        </ul>
      )} */}
    </div>
  );
};

export default NotificationCenterComponent;
