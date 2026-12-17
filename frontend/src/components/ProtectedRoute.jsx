import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute() {
  const { user, checking } = useAuth();
  if (checking) return <div className="center-screen">Checking session…</div>;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
