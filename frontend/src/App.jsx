import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router-dom";

import AdminRoute from "./components/AdminRoute";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Sidebar from "./components/Sidebar";
import { AuthProvider } from "./context/AuthContext";
import { useAuth } from "./context/useAuth";
import ActivityMonitor from "./pages/ActivityMonitor";
import AddRecipe from "./pages/AddRecipe";
import AdminDashboard from "./pages/AdminDashboard";
import AdminRecipes from "./pages/AdminRecipes";
import AdminUserDetails from "./pages/AdminUserDetails";
import AdminUsers from "./pages/AdminUsers";
import Dashboard from "./pages/Dashboard";
import EditRecipe from "./pages/EditRecipe";
import Login from "./pages/Login";
import MyRecipes from "./pages/MyRecipes";
import Profile from "./pages/Profile";
import RecipeDetails from "./pages/RecipeDetails";
import RecipeList from "./pages/RecipeList";
import Register from "./pages/Register";

function AppLayout() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-vh-100 bg-light">
      <Navbar />
      {isAuthenticated ? (
        <div className="d-flex">
          <Sidebar />
          <section className="flex-grow-1 app-content p-3 p-md-4">
            <Outlet />
          </section>
        </div>
      ) : (
        <section className="container py-4">
          <Outlet />
        </section>
      )}
    </div>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin/login" element={<Login adminMode />} />
        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/recipes" element={<RecipeList />} />
          <Route path="/recipes/add" element={<AddRecipe />} />
          <Route path="/recipes/:id" element={<RecipeDetails />} />
          <Route path="/recipes/:id/edit" element={<EditRecipe />} />
          <Route path="/my-recipes" element={<MyRecipes />} />
          <Route path="/profile" element={<Profile />} />

          <Route element={<AdminRoute />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/users/:id" element={<AdminUserDetails />} />
            <Route path="/admin/recipes" element={<AdminRecipes />} />
            <Route path="/admin/activity" element={<ActivityMonitor />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
