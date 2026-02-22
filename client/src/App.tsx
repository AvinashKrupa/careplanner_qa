// src/App.tsx

import { AppointmentsProvider } from './pages/Calendar/contextProvider/AppointmentContextProvider';
import AppRouter from './router';
import './css/style.css';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import NotificationCenterComponent from './components/NotificationCenterComponent';
import { CRMProvider } from './pages/Calendar/contextProvider/CrmProvider';
import { PermissionProvider } from '@/pages/Calendar/contextProvider/PermissionProvider';

type AppProps = {
  token: string;
};

function App({}: AppProps): JSX.Element {
  // Create a QueryClient instance
  const queryClient = new QueryClient();
  return (
    <QueryClientProvider client={queryClient}>
      <PermissionProvider>
      <CRMProvider>
        <AppointmentsProvider>
          <AppRouter />
        </AppointmentsProvider>
        <NotificationCenterComponent />
      </CRMProvider>
      </PermissionProvider>
    </QueryClientProvider>
  );
}

export default App;
