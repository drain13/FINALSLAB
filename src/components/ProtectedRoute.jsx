import { Navigate, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

export const homeFor = (user) => (user?.role === "admin" ? "/admin" : "/");


export function ProtectedRoute({ allowedRoles, children }) {
  const user = useAuthStore((s) => s.user);
  const location = useLocation();
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (!allowedRoles.includes(user.role)) return <Navigate to={homeFor(user)} replace />;
  return children;
}


export function GuestRoute({ children }) {
  const user = useAuthStore((s) => s.user);
  return user ? <Navigate to={homeFor(user)} replace /> : children;
}

export function PublicRoute({ children }) {
  const user = useAuthStore((s) => s.user);
  return user?.role === "admin" ? <Navigate to="/admin" replace /> : children;
}
