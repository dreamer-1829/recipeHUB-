import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import ConfirmModal from "../components/ConfirmModal";
import Loader from "../components/Loader";
import RecipeCard from "../components/RecipeCard";
import { deleteRecipeApi, getMyRecipesApi, parseError } from "../services/api";

const PAGE_SIZE = 6;

function MyRecipes() {
  const location = useLocation();
  const navigate = useNavigate();
  const [recipes, setRecipes] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState(location.state?.message || "");
  const [selectedRecipe, setSelectedRecipe] = useState(null);

  const fetchMyRecipes = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getMyRecipesApi({
        page,
        page_size: PAGE_SIZE,
        search: search || undefined,
        status: status || undefined,
      });
      const count = data.count || 0;
      setRecipes(data.results || []);
      setTotalPages(Math.max(1, Math.ceil(count / PAGE_SIZE)));
    } catch (requestError) {
      setError(parseError(requestError, "Failed to load my recipes."));
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    fetchMyRecipes();
  }, [fetchMyRecipes]);

  function handleSearchSubmit(event) {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  }

  async function handleDeleteConfirm() {
    if (!selectedRecipe) {
      return;
    }
    try {
      await deleteRecipeApi(selectedRecipe.id);
      setMessage("Recipe deleted successfully.");
      setSelectedRecipe(null);
      fetchMyRecipes();
    } catch (requestError) {
      setError(parseError(requestError, "Failed to delete recipe."));
      setSelectedRecipe(null);
    }
  }

  if (loading) {
    return <Loader message="Loading my recipes..." />;
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h3 mb-0">My Recipes</h1>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card shadow-sm mb-3">
        <div className="card-body">
          <form className="row g-2" onSubmit={handleSearchSubmit}>
            <div className="col-md-8">
              <input
                className="form-control"
                placeholder="Search my recipes"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
              />
            </div>
            <div className="col-md-2">
              <select
                className="form-select"
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value);
                  setPage(1);
                }}
              >
                <option value="">All status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div className="col-md-2 d-grid">
              <button className="btn btn-primary" type="submit">
                Search
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="row g-3">
        {recipes.length ? (
          recipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              canEdit
              onEdit={() => navigate(`/recipes/${recipe.id}/edit`)}
              onDelete={() => setSelectedRecipe(recipe)}
            />
          ))
        ) : (
          <div className="col-12">
            <div className="alert alert-info mb-0">You have no recipes yet.</div>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <nav className="mt-3">
          <ul className="pagination justify-content-center">
            <li className={`page-item ${page <= 1 ? "disabled" : ""}`}>
              <button
                className="page-link"
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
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
        show={Boolean(selectedRecipe)}
        title="Delete recipe"
        message={`Delete "${selectedRecipe?.title || ""}"?`}
        confirmText="Delete"
        onConfirm={handleDeleteConfirm}
        onClose={() => setSelectedRecipe(null)}
      />
    </>
  );
}

export default MyRecipes;
