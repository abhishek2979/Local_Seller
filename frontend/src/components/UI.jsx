import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ children, sellerOnly = false, userOnly = false }) {
  const { isLoggedIn, isSeller, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Loader />;
  if (!isLoggedIn) return <Navigate to={sellerOnly ? '/seller/login' : '/login'} state={{ from: location }} replace />;
  if (sellerOnly && !isSeller) return <Navigate to="/" replace />;
  if (userOnly && isSeller) return <Navigate to="/seller/dashboard" replace />;
  return children;
}

export function Loader({ message = 'Loading...' }) {
  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3 text-gray-500">
      <div className="w-8 h-8 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin" />
      <p className="text-sm">{message}</p>
    </div>
  );
}

export function Spinner({ size = 18 }) {
  return <div className="border-2 border-white/40 border-t-white rounded-full animate-spin inline-block" style={{ width: size, height: size }} />;
}

export function EmptyState({ icon, title, subtitle, action }) {
  return (
    <div className="text-center py-16 text-gray-500">
      {icon && <div className="text-4xl mb-3">{icon}</div>}
      <p className="font-semibold text-gray-700 text-base">{title}</p>
      {subtitle && <p className="text-sm mt-1 max-w-xs mx-auto">{subtitle}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
