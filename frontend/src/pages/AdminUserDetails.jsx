import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import ConfirmModal from "../components/ConfirmModal";
import Loader from "../components/Loader";
import {
  getAdminUserDetailsApi,
  parseError,
  toggleAdminUserBlockApi,
} from "../services/api";

function AdminUserDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadUserDetails() {
      try {
        const data = await getAdminUserDetailsApi(id);
        if (active) {
          setUserData(data);
        }
      } catch (requestError) {
        if (active) {
          setError(parseError(requestError, "Failed to load user details."));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadUserDetails();
    return () => {
      active = false;
    };
  }, [id]);

  async function handleToggleBlock() {
    try {
      await toggleAdminUserBlockApi(id);
      const updated = await getAdminUserDetailsApi(id);
      setUserData(updated);
      setMessage(
        `${updated.username} is now ${updated.is_active ? "active" : "blocked"}.`
      );
    } catch (requestError) {
      setError(parseError(requestError, "Failed to update user status."));
    } finally {
      setShowConfirm(false);
    }
  }

  if (loading) {
    return <Loader message="Loading user details..." />;
  }

  if (error) {
    return <div className="alert alert-danger">{error}</div>;
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h3 mb-0">User Details</h1>
        <button type="button" className="btn btn-outline-secondary" onClick={() => navigate("/admin/users")}>
          Back
        </button>
      </div>

      {message && <div className="alert alert-success">{message}</div>}

      <div className="card shadow-sm mb-3">
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-6">
              <strong>Username:</strong> {userData.username}
            </div>
            <div className="col-md-6">
              <strong>Email:</strong> {userData.email}
            </div>
            <div className="col-md-6">
              <strong>Role:</strong> {userData.is_staff ? "Admin" : "User"}
            </div>
            <div className="col-md-6">
              <strong>Status:</strong>{" "}
              <span className={`badge ${userData.is_active ? "text-bg-success" : "text-bg-danger"}`}>
                {userData.is_active ? "Active" : "Blocked"}
              </span>
            </div>
          </div>
          <button
            type="button"
            className={`btn mt-3 ${userData.is_active ? "btn-outline-danger" : "btn-outline-success"}`}
            onClick={() => setShowConfirm(true)}
          >
            {userData.is_active ? "Block User" : "Unblock User"}
          </button>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <h2 className="h5 mb-3">User Recipes</h2>
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Difficulty</th>
                  <th>Views</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {userData.recipes.length ? (
                  userData.recipes.map((recipe) => (
                    <tr key={recipe.id}>
                      <td>{recipe.id}</td>
                      <td>{recipe.title}</td>
                      <td className="text-capitalize">{recipe.difficulty}</td>
                      <td>{recipe.view_count}</td>
                      <td>
                        <Link className="btn btn-sm btn-outline-primary" to={`/recipes/${recipe.id}`}>
                          Open
                        </Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="text-center py-4">
                      No recipes found for this user.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <ConfirmModal
        show={showConfirm}
        title={`${userData.is_active ? "Block" : "Unblock"} user`}
        message={`Are you sure you want to ${
          userData.is_active ? "block" : "unblock"
        } ${userData.username}?`}
        confirmText={userData.is_active ? "Block" : "Unblock"}
        variant={userData.is_active ? "danger" : "success"}
        onConfirm={handleToggleBlock}
        onClose={() => setShowConfirm(false)}
      />
    </>
  );
}

export default AdminUserDetails;
