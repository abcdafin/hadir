import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

export default function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated } = useAuthStore();

  // If store says not authenticated, check localStorage as fallback
  if (!isAuthenticated) {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    if (token && userStr) {
      // Hydrate the store from localStorage
      try {
        const parsedUser = JSON.parse(userStr);
        useAuthStore.getState().setAuth(parsedUser, token);
      } catch {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        return <Navigate to="/login" replace />;
      }
    } else {
      return <Navigate to="/login" replace />;
    }
  }

  const currentUser = useAuthStore.getState().user;
  if (allowedRoles && currentUser && !allowedRoles.includes(currentUser.role)) {
    const redirectPath = currentUser.role === 'ADMIN' ? '/admin/dashboard' : '/employee/dashboard';
    return <Navigate to={redirectPath} replace />;
  }

  return <>{children}</>;
}
