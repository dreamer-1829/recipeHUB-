import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import ConfirmModal from "../components/ConfirmModal";
import Loader from "../components/Loader";
import RecipeCard from "../components/RecipeCard";
import { useAuth } from "../context/useAuth";
import { deleteRecipeApi, getRecipesApi, parseError } from "../services/api";

const PAGE_SIZE = 6;

function PaginationBar({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) {
    return null;
  }

  return (
    <nav className="mt-3">
      <ul className="pagination justify-content-center">
        <li className={`page-item ${page <= 1 ? "disabled" : ""}`}>
          <button
            type="button"
            className="page-link"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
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
            type="button"
            className="page-link"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
          >
            Next
          </button>
        </li>
      </ul>
    </nav>
  );
}

function RecipeList() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [status, setStatus] = useState("");
  const [selectedRecipe, setSelectedRecipe] = useState(null);

  const fetchRecipes = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getRecipesApi({
        page,
        page_size: PAGE_SIZE,
        search: search || undefined,
        difficulty: difficulty || undefined,
        status: status || undefined,
      });
      const count = data.count || 0;
      const pages = Math.max(1, Math.ceil(count / PAGE_SIZE));
      setRecipes(data.results || []);
      setTotalPages(pages);
    } catch (requestError) {
      setError(parseError(requestError, "Failed to load recipes."));
    } finally {
      setLoading(false);
    }
  }, [page, search, difficulty, status]);

  useEffect(() => {
    fetchRecipes();
  }, [fetchRecipes]);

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
      fetchRecipes();
    } catch (requestError) {
      setError(parseError(requestError, "Failed to delete recipe."));
      setSelectedRecipe(null);
    }
  }

  if (loading) {
    return <Loader message="Loading recipes..." />;
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h3 mb-0">Recipe List</h1>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card shadow-sm mb-3">
        <div className="card-body">
          <form onSubmit={handleSearchSubmit} className="row g-2">
            <div className="col-md-5">
              <input
                className="form-control"
                placeholder="Search title, description, ingredients..."
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
              />
            </div>
            <div className="col-md-3">
              <select
                className="form-select"
                value={difficulty}
                onChange={(event) => {
                  setDifficulty(event.target.value);
                  setPage(1);
                }}
              >
                <option value="">Any difficulty</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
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
                <option value="">Any status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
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

      <div className="row g-3">
        {recipes.length > 0 ? (
          recipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              canEdit={user?.id === recipe.created_by_id || Boolean(user?.is_staff)}
              onEdit={() => navigate(`/recipes/${recipe.id}/edit`)}
              onDelete={() => setSelectedRecipe(recipe)}
            />
          ))
        ) : (
          <div className="col-12">
            <div className="alert alert-info mb-0">No recipes found.</div>
          </div>
        )}
      </div>

      <PaginationBar page={page} totalPages={totalPages} onPageChange={setPage} />

      <ConfirmModal
        show={Boolean(selectedRecipe)}
        title="Delete recipe"
        message={`Delete "${selectedRecipe?.title || ""}"? This cannot be undone.`}
        confirmText="Delete"
        onConfirm={handleDeleteConfirm}
        onClose={() => setSelectedRecipe(null)}
      />
    </>
  );
}

export default RecipeList;
