// src/router/index.tsx
import { lazy } from 'react';
import { Routes, Route, Outlet } from 'react-router-dom';
import PrivateRoute from './PrivateRoute';
import Unauthorized from '@/pages/Unauthorized/Unauthorized';
import Layout from '@/Layout/Layout';
import AccessDenied from '@/pages/AccessDenied/AccessDenied';

const CalendarPage = lazy(
  (): Promise<{ default: React.ComponentType<unknown> }> =>
    import('../pages/Calendar/CalendarPage'),
);

const SimpleResourceTimeline = lazy(
  (): Promise<{ default: React.ComponentType<any> }> =>
    import('@/pages/ResourceTimeline/FullCalendarResourceTimelineSimple'),
);

function AppRouter(): JSX.Element {
  return (
<Routes>

      {/* Protected routes */}
      <Route element={<PrivateRoute />}>
        <Route
          element={<Layout><Outlet /></Layout>}
        >
          <Route path="/" element={<CalendarPage />} />
          <Route
            path="/timeline"
            element={<SimpleResourceTimeline initialView="resourceTimelineDay" />}
          />
        </Route>
      </Route>

      {/* Public route */}
      <Route path="/unauthorized" element={<Unauthorized />} />
      <Route
          element={<Layout><Outlet /></Layout>}
        >
      <Route path="/access-denied" element={<AccessDenied />} />
      </Route>

    </Routes>
  );
}

export default AppRouter;
