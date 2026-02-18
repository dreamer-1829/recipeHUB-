import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import ConfirmModal from "../components/ConfirmModal";
import Loader from "../components/Loader";
import { useAuth } from "../context/useAuth";
import {
  deleteRecipeApi,
  getRecipeDetailsApi,
  incrementRecipeViewApi,
  parseError,
} from "../services/api";

function RecipeDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showDelete, setShowDelete] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadDetails() {
      setLoading(true);
      try {
        const [details, viewData] = await Promise.all([
          getRecipeDetailsApi(id),
          incrementRecipeViewApi(id),
        ]);
        if (active) {
          setRecipe({ ...details, view_count: viewData.view_count });
        }
      } catch (requestError) {
        if (active) {
          setError(parseError(requestError, "Failed to load recipe details."));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadDetails();
    return () => {
      active = false;
    };
  }, [id]);

  async function handleDelete() {
    try {
      await deleteRecipeApi(id);
      navigate("/my-recipes", {
        replace: true,
        state: { message: "Recipe deleted successfully." },
      });
    } catch (requestError) {
      setError(parseError(requestError, "Failed to delete recipe."));
    } finally {
      setShowDelete(false);
    }
  }

  if (loading) {
    return <Loader message="Loading recipe details..." />;
  }

  if (error) {
    return <div className="alert alert-danger">{error}</div>;
  }

  const canEdit = user?.id === recipe.created_by_id || Boolean(user?.is_staff);

  return (
    <>
      <div className="card shadow-sm">
        {recipe.image_url && (
          <img src={recipe.image_url} alt={recipe.title} className="recipe-details-image card-img-top" />
        )}
        <div className="card-body">
          <div className="d-flex flex-wrap justify-content-between gap-2 mb-2">
            <h1 className="h3 mb-0">{recipe.title}</h1>
            <span className="badge text-bg-info">Views: {recipe.view_count}</span>
          </div>
          <p className="text-muted mb-2">
            By {recipe.created_by} | {recipe.cooking_time} mins |{" "}
            <span className="text-capitalize">{recipe.difficulty}</span>
          </p>
          <hr />
          <h2 className="h5">Description</h2>
          <p style={{ whiteSpace: "pre-wrap" }}>{recipe.description || "No description"}</p>

          <h2 className="h5 mt-4">Ingredients</h2>
          <p style={{ whiteSpace: "pre-wrap" }}>{recipe.ingredients || "No ingredients"}</p>

          <h2 className="h5 mt-4">Cooking Steps</h2>
          <p style={{ whiteSpace: "pre-wrap" }}>{recipe.cooking_steps || "No steps"}</p>

          <div className="d-flex flex-wrap gap-2 mt-4">
            <Link className="btn btn-outline-secondary" to="/recipes">
              Back
            </Link>
            {canEdit && (
              <>
                <button
                  type="button"
                  className="btn btn-outline-primary"
                  onClick={() => navigate(`/recipes/${recipe.id}/edit`)}
                >
                  Edit
                </button>
                <button type="button" className="btn btn-outline-danger" onClick={() => setShowDelete(true)}>
                  Delete
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <ConfirmModal
        show={showDelete}
        title="Delete recipe"
        message={`Delete "${recipe.title}"?`}
        confirmText="Delete"
        onConfirm={handleDelete}
        onClose={() => setShowDelete(false)}
      />
    </>
  );
}

export default RecipeDetails;
