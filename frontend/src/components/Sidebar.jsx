import { NavLink } from "react-router-dom";

import { useAuth } from "../context/useAuth";

function Sidebar() {
  const { isAdmin } = useAuth();

  return (
    <aside className="app-sidebar bg-white border-end">
      <div className="p-3 border-bottom">
        <h2 className="h6 mb-0">Navigation</h2>
      </div>

      <nav className="nav flex-column p-2">
        <NavLink className="nav-link" to="/dashboard">
          Dashboard
        </NavLink>
        <NavLink className="nav-link" to="/recipes">
          All Recipes
        </NavLink>
        <NavLink className="nav-link" to="/recipes/add">
          Add Recipe
        </NavLink>
        <NavLink className="nav-link" to="/my-recipes">
          My Recipes
        </NavLink>
        <NavLink className="nav-link" to="/profile">
          Profile
        </NavLink>
        {isAdmin && (
          <>
            <hr className="my-2" />
            <div className="px-3 text-uppercase text-muted small mb-1">Admin</div>
            <NavLink className="nav-link" to="/admin/dashboard">
              Admin Dashboard
            </NavLink>
            <NavLink className="nav-link" to="/admin/users">
              Users
            </NavLink>
            <NavLink className="nav-link" to="/admin/recipes">
              Recipes
            </NavLink>
            <NavLink className="nav-link" to="/admin/activity">
              Activity Monitor
            </NavLink>
          </>
        )}
      </nav>
    </aside>
  );
}

export default Sidebar;
