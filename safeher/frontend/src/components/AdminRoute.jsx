import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

/**
 * Restricts access to administrator-only pages.
 * Unauthenticated users are sent to the administrator login page,
 * while standard users are redirected to the main application dashboard.
 */
export default function AdminRoute({ children }) {
  const { isAuthenticated, user } = useContext(AuthContext);

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  if (!user?.isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
}
