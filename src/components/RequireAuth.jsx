import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext";
import { Spinner } from "./ui";
/** Layout route: only signed-in users get inside, others go to Login and come back after. */
export default function RequireAuth() {
  const { user, loading } = useAuth(), location = useLocation();
  if (loading) return <Spinner label="Сессия тексеріліп жатыр…" />; // Spinner translates its label
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  return <Outlet />;
}
