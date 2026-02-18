import { Navigate, Outlet } from "react-router-dom";

import { useAuth } from "../context/useAuth";
import Loader from "./Loader";

function AdminRoute() {
  const { loading, isAdmin } = useAuth();

  if (loading) {
    return <Loader message="Checking admin access..." fullPage />;
  }

  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

export default AdminRoute;
