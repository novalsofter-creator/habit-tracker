import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { FullPageLoader } from '../ui/Spinner.jsx';

// Защита приватных маршрутов на клиенте.
// Важно: это только UX-удобство — настоящая защита живёт на бэкенде (JWT).
export default function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <FullPageLoader label="Восстанавливаем сессию…" />
      </div>
    );
  }

  if (!isAuthenticated) {
    // Запоминаем, куда пользователь шёл, чтобы вернуть после входа
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
