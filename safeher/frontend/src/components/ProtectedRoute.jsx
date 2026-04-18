/**
 * Protects standard user routes from unauthenticated access.
 * Administrator accounts are redirected to the administrator dashboard
 * to preserve role-based navigation flow.
 */
import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, user } = useContext(AuthContext);
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (user?.isAdmin) {
    return <Navigate to="/admin" replace />;
  }
  return children;
}
