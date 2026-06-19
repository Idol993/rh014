import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';

interface Props { children: React.ReactNode }

export default function ProtectedRoute({ children }: Props) {
  const { user, canAccess } = useAuthStore();
  const location = useLocation();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', location.pathname === '/dashboard' || location.pathname === '/kds');
  }, [location.pathname]);

  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!canAccess(location.pathname)) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}
