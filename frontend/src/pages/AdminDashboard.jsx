import { useEffect, useState } from "react";

import Loader from "../components/Loader";
import { getAdminDashboardApi, parseError } from "../services/api";

function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadAdminDashboard() {
      try {
        const response = await getAdminDashboardApi();
        if (active) {
          setData(response);
        }
      } catch (requestError) {
        if (active) {
          setError(parseError(requestError, "Failed to load admin dashboard."));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadAdminDashboard();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <Loader message="Loading admin dashboard..." />;
  }

  return (
    <>
      <h1 className="h3 mb-3">Admin Dashboard</h1>
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="row g-3">
        <div className="col-md-6 col-xl-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <p className="text-muted mb-1">Total Users</p>
              <h2 className="h4 mb-0">{data?.total_users || 0}</h2>
            </div>
          </div>
        </div>
        <div className="col-md-6 col-xl-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <p className="text-muted mb-1">Blocked Users</p>
              <h2 className="h4 mb-0">{data?.blocked_users || 0}</h2>
            </div>
          </div>
        </div>
        <div className="col-md-6 col-xl-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <p className="text-muted mb-1">Total Recipes</p>
              <h2 className="h4 mb-0">{data?.total_recipes || 0}</h2>
            </div>
          </div>
        </div>
        <div className="col-md-6 col-xl-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <p className="text-muted mb-1">Total Reports</p>
              <h2 className="h4 mb-0">{data?.total_reports || 0}</h2>
            </div>
          </div>
        </div>
        <div className="col-md-6 col-xl-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <p className="text-muted mb-1">Total Views</p>
              <h2 className="h4 mb-0">{data?.total_views || 0}</h2>
            </div>
          </div>
        </div>
        <div className="col-md-6 col-xl-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <p className="text-muted mb-1">Activity Logs</p>
              <h2 className="h4 mb-0">{data?.activity_count || 0}</h2>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default AdminDashboard;
