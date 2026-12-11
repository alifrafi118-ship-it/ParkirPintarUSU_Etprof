import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

// role 'admin' juga boleh membuka panel petugas.
export default function ProtectedRoute({ role, children }) {
  const auth = useAuth();
  if (auth.loading) return <div className="h-screen grid place-items-center text-slate-500">Memeriksa sesi…</div>;
  if (!auth.user) return <Navigate to="/login" replace />;
  if (role && auth.role !== role && auth.role !== 'admin') return <Navigate to="/login" replace />;
  return typeof children === 'function' ? children(auth) : children;
}
