import { useCallback, useEffect, useState } from "react";

import Loader from "../components/Loader";
import { getActivityMonitorApi, parseError } from "../services/api";

const PAGE_SIZE = 12;

function formatDateTime(value) {
  return new Date(value).toLocaleString();
}

function ActivityMonitor() {
  const [activities, setActivities] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchActivities = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getActivityMonitorApi({
        page,
        page_size: PAGE_SIZE,
        search: search || undefined,
      });
      setActivities(data.results || []);
      setTotalPages(Math.max(1, Math.ceil((data.count || 0) / PAGE_SIZE)));
    } catch (requestError) {
      setError(parseError(requestError, "Failed to load activity logs."));
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  function handleSearchSubmit(event) {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  }

  if (loading) {
    return <Loader message="Loading activity monitor..." />;
  }

  return (
    <>
      <h1 className="h3 mb-3">Activity Monitor</h1>
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card shadow-sm mb-3">
        <div className="card-body">
          <form className="row g-2" onSubmit={handleSearchSubmit}>
            <div className="col-md-10">
              <input
                className="form-control"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search by action, details, or username"
              />
            </div>
            <div className="col-md-2 d-grid">
              <button className="btn btn-primary" type="submit">
                Search
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="table-responsive">
          <table className="table table-striped mb-0">
            <thead className="table-light">
              <tr>
                <th>Time</th>
                <th>User</th>
                <th>Action</th>
                <th>Details</th>
                <th>IP</th>
              </tr>
            </thead>
            <tbody>
              {activities.length ? (
                activities.map((item) => (
                  <tr key={item.id}>
                    <td>{formatDateTime(item.created_at)}</td>
                    <td>{item.username || "N/A"}</td>
                    <td>{item.action}</td>
                    <td>{item.details || "-"}</td>
                    <td>{item.ip_address || "-"}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center py-4">
                    No activity logs found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {totalPages > 1 && (
        <nav className="mt-3">
          <ul className="pagination justify-content-center">
            <li className={`page-item ${page <= 1 ? "disabled" : ""}`}>
              <button className="page-link" type="button" onClick={() => setPage((current) => Math.max(1, current - 1))}>
                Previous
              </button>
            </li>
            <li className="page-item disabled">
              <span className="page-link">
                Page {page} of {totalPages}
              </span>
            </li>
            <li className={`page-item ${page >= totalPages ? "disabled" : ""}`}>
              <button
                className="page-link"
                type="button"
                onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
              >
                Next
              </button>
            </li>
          </ul>
        </nav>
      )}
    </>
  );
}

export default ActivityMonitor;
