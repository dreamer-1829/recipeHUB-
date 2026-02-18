import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import Loader from "../components/Loader";
import { getAdminRecipesApi, parseError } from "../services/api";

const PAGE_SIZE = 10;

function AdminRecipes() {
  const [recipes, setRecipes] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchRecipes = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getAdminRecipesApi({
        page,
        page_size: PAGE_SIZE,
        search: search || undefined,
        difficulty: difficulty || undefined,
      });
      setRecipes(data.results || []);
      setTotalPages(Math.max(1, Math.ceil((data.count || 0) / PAGE_SIZE)));
    } catch (requestError) {
      setError(parseError(requestError, "Failed to load recipes."));
    } finally {
      setLoading(false);
    }
  }, [page, search, difficulty]);

  useEffect(() => {
    fetchRecipes();
  }, [fetchRecipes]);

  function handleSearchSubmit(event) {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  }

  if (loading) {
    return <Loader message="Loading recipes..." />;
  }

  return (
    <>
      <h1 className="h3 mb-3">Admin - Recipes</h1>
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card shadow-sm mb-3">
        <div className="card-body">
          <form className="row g-2" onSubmit={handleSearchSubmit}>
            <div className="col-md-8">
              <input
                className="form-control"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search title, description, owner"
              />
            </div>
            <div className="col-md-2">
              <select
                className="form-select"
                value={difficulty}
                onChange={(event) => {
                  setDifficulty(event.target.value);
                  setPage(1);
                }}
              >
                <option value="">All levels</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            <div className="col-md-2 d-grid">
              <button type="submit" className="btn btn-primary">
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
                <th>Title</th>
                <th>Owner</th>
                <th>Difficulty</th>
                <th>Time</th>
                <th>Views</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {recipes.length ? (
                recipes.map((recipe) => (
                  <tr key={recipe.id}>
                    <td>{recipe.id}</td>
                    <td>{recipe.title}</td>
                    <td>{recipe.created_by}</td>
                    <td className="text-capitalize">{recipe.difficulty}</td>
                    <td>{recipe.cooking_time} mins</td>
                    <td>{recipe.view_count}</td>
                    <td>
                      <span className={`badge ${recipe.is_active ? "text-bg-success" : "text-bg-secondary"}`}>
                        {recipe.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <Link className="btn btn-sm btn-outline-primary" to={`/recipes/${recipe.id}`}>
                        View
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="text-center py-4">
                    No recipes found.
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

export default AdminRecipes;
