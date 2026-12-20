import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { HOME } from '../lib/workflow.js';
import { Spinner } from './ui.jsx';

// Protección de rutas: exige sesión y, opcionalmente, un rol permitido
export default function ProtectedRoute({ roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (roles && !roles.includes(user.rol)) return <Navigate to={HOME[user.rol]} replace />;
  return <Outlet />;
}
