import { Navigate, Outlet } from "react-router-dom";
import { getToken, getUser } from "../lib/auth";

export default function ProtectedRoute({ roles }) {
  const user = getUser();

  if (!getToken() || !user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;

  return <Outlet />;
}
