import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../context/useAuth";

function Login({ adminMode = false }) {
  const { login, getApiError, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const nextPath = location.state?.from?.pathname || (adminMode ? "/admin/dashboard" : "/dashboard");
  const message = location.state?.message || "";

  if (isAuthenticated) {
    return <Navigate to={isAdmin ? "/admin/dashboard" : "/dashboard"} replace />;
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(
        {
          username: formData.username.trim(),
          password: formData.password,
        },
        adminMode
      );
      navigate(nextPath, { replace: true });
    } catch (loginError) {
      setError(getApiError(loginError, "Login failed."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="row justify-content-center py-5">
      <div className="col-md-6 col-lg-4">
        <div className="card shadow-sm">
          <div className="card-body p-4">
            <h1 className="h4 mb-3 text-center">{adminMode ? "Admin Login" : "User Login"}</h1>

            {message && <div className="alert alert-success">{message}</div>}
            {error && <div className="alert alert-danger">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="username" className="form-label">
                  Username
                </label>
                <input
                  id="username"
                  name="username"
                  className="form-control"
                  value={formData.username}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="password" className="form-label">
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  className="form-control"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary w-100" disabled={loading}>
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            {!adminMode ? (
              <p className="text-center mt-3 mb-0">
                New user? <Link to="/register">Create account</Link>
              </p>
            ) : (
              <p className="text-center mt-3 mb-0">
                <Link to="/login">Go to user login</Link>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
