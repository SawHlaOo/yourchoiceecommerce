import { Navigate, Outlet, useLocation } from 'react-router';
import { useApp } from '../appContext';
import { Spinner } from './ui';

export default function ProtectedRoute({ requiredRole = null }) {
  const { user, authLoading } = useApp();
  const token = localStorage.getItem('token');
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center" role="status">
        <Spinner label="Checking session" />
      </div>
    );
  }

  if (!token) {
    return <Navigate to={location.pathname.startsWith('/admin') ? '/admin/login' : '/login'} replace state={{ from: location }} />;
  }

  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to={requiredRole === 'ADMIN' ? '/admin/login' : '/'} replace state={{ from: location }} />;
  }

  return <Outlet />;
}
