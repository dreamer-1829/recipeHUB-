import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import ConfirmModal from "../components/ConfirmModal";
import Loader from "../components/Loader";
import { getAdminUsersApi, parseError, toggleAdminUserBlockApi } from "../services/api";

const PAGE_SIZE = 10;

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [blocked, setBlocked] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getAdminUsersApi({
        page,
        page_size: PAGE_SIZE,
        search: search || undefined,
        blocked: blocked || undefined,
      });
      setUsers(data.results || []);
      setTotalPages(Math.max(1, Math.ceil((data.count || 0) / PAGE_SIZE)));
    } catch (requestError) {
      setError(parseError(requestError, "Failed to load users."));
    } finally {
      setLoading(false);
    }
  }, [page, search, blocked]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  function handleSearchSubmit(event) {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  }

  async function handleToggleBlock() {
    if (!selectedUser) {
      return;
    }

    try {
      const response = await toggleAdminUserBlockApi(selectedUser.id);
      setMessage(
        `${response.username} is now ${response.is_active ? "active" : "blocked"}.`
      );
      setSelectedUser(null);
      fetchUsers();
    } catch (requestError) {
      setError(parseError(requestError, "Failed to update user status."));
      setSelectedUser(null);
    }
  }

  if (loading) {
    return <Loader message="Loading users..." />;
  }

  return (
    <>
      <h1 className="h3 mb-3">Admin - Users</h1>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card shadow-sm mb-3">
        <div className="card-body">
          <form className="row g-2" onSubmit={handleSearchSubmit}>
            <div className="col-md-6">
              <input
                className="form-control"
                placeholder="Search username or email"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
              />
            </div>
            <div className="col-md-3">
              <select
                className="form-select"
                value={blocked}
                onChange={(event) => {
                  setBlocked(event.target.value);
                  setPage(1);
                }}
              >
                <option value="">All users</option>
                <option value="true">Blocked only</option>
                <option value="false">Active only</option>
              </select>
            </div>
            <div className="col-md-3 d-grid">
              <button className="btn btn-primary" type="submit">
                Search
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr>
                <th>ID</th>
                <th>Username</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Recipes</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.length ? (
                users.map((item) => (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td>{item.username}</td>
                    <td>{item.email}</td>
                    <td>{item.is_staff ? "Admin" : "User"}</td>
                    <td>
                      <span className={`badge ${item.is_active ? "text-bg-success" : "text-bg-danger"}`}>
                        {item.is_active ? "Active" : "Blocked"}
                      </span>
                    </td>
                    <td>{item.recipe_count}</td>
                    <td>
                      <div className="d-flex gap-2">
                        <Link className="btn btn-sm btn-outline-primary" to={`/admin/users/${item.id}`}>
                          Details
                        </Link>
                        <button
                          type="button"
                          className={`btn btn-sm ${
                            item.is_active ? "btn-outline-danger" : "btn-outline-success"
                          }`}
                          onClick={() => setSelectedUser(item)}
                        >
                          {item.is_active ? "Block" : "Unblock"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="text-center py-4">
                    No users found.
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

      <ConfirmModal
        show={Boolean(selectedUser)}
        title={`${selectedUser?.is_active ? "Block" : "Unblock"} user`}
        message={`Are you sure you want to ${
          selectedUser?.is_active ? "block" : "unblock"
        } ${selectedUser?.username || ""}?`}
        confirmText={selectedUser?.is_active ? "Block" : "Unblock"}
        variant={selectedUser?.is_active ? "danger" : "success"}
        onConfirm={handleToggleBlock}
        onClose={() => setSelectedUser(null)}
      />
    </>
  );
}

export default AdminUsers;
