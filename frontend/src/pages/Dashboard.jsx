import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import Loader from "../components/Loader";
import { getDashboardStatsApi } from "../services/api";

function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      try {
        const response = await getDashboardStatsApi();
        if (active) {
          setData(response);
        }
      } catch {
        if (active) {
          setError("Failed to load dashboard data.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <Loader message="Loading dashboard..." />;
  }

  const stats = data?.stats || {};
  const recent = data?.recent_recipes || [];

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h3 mb-0">Dashboard</h1>
        <Link to="/recipes/add" className="btn btn-primary">
          Add Recipe
        </Link>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row g-3 mb-4">
        <div className="col-md-6 col-xl-3">
          <div className="card shadow-sm">
            <div className="card-body">
              <p className="text-muted mb-1">My Recipes</p>
              <h2 className="h4 mb-0">{stats.my_recipes || 0}</h2>
            </div>
          </div>
        </div>
        <div className="col-md-6 col-xl-3">
          <div className="card shadow-sm">
            <div className="card-body">
              <p className="text-muted mb-1">Active Recipes</p>
              <h2 className="h4 mb-0">{stats.active_recipes || 0}</h2>
            </div>
          </div>
        </div>
        <div className="col-md-6 col-xl-3">
          <div className="card shadow-sm">
            <div className="card-body">
              <p className="text-muted mb-1">Reports</p>
              <h2 className="h4 mb-0">{stats.reports || 0}</h2>
            </div>
          </div>
        </div>
        <div className="col-md-6 col-xl-3">
          <div className="card shadow-sm">
            <div className="card-body">
              <p className="text-muted mb-1">Total Views</p>
              <h2 className="h4 mb-0">{stats.total_views || 0}</h2>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <h2 className="h5 mb-3">Recent Recipes</h2>
          {recent.length === 0 ? (
            <p className="mb-0 text-muted">No recent recipes found.</p>
          ) : (
            <ul className="list-group list-group-flush">
              {recent.map((recipe) => (
                <li key={recipe.id} className="list-group-item px-0">
                  <Link to={`/recipes/${recipe.id}`}>{recipe.title}</Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}

export default Dashboard;
