import { Navigate, Outlet } from 'react-router-dom';
import { Permissions } from '@/lib/permissions';
import { usePermissions } from '@/pages/Calendar/contextProvider/PermissionProvider';
import { VITE_LOGIN_REQUEST } from '@/config';

export default function PrivateRoute() {
  const token = sessionStorage.getItem('authToken');
  if (!token) {
    // Redirect to login page
    window.location.href = VITE_LOGIN_REQUEST;
    return null;
  }

  const { loading, hasPermission } = usePermissions();

  if (loading) {
    // Later can add a small spinner component
    return null;
  }

  const canAccessSchedule = hasPermission(Permissions.SCHEDULE);
  if (!canAccessSchedule) {
    return <Navigate to="/access-denied" replace />;
  }

  return <Outlet />;
}
