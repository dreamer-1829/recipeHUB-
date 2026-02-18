import { Link } from "react-router-dom";

function RecipeCard({ recipe, canEdit, onEdit, onDelete }) {
  return (
    <div className="col-md-6 col-xl-4">
      <div className="card h-100 shadow-sm">
        {recipe.image_url ? (
          <img
            src={recipe.image_url}
            alt={recipe.title}
            className="card-img-top recipe-card-image"
          />
        ) : (
          <div className="recipe-card-placeholder d-flex align-items-center justify-content-center">
            <span className="text-muted small">No image</span>
          </div>
        )}

        <div className="card-body d-flex flex-column">
          <h5 className="card-title">{recipe.title}</h5>
          <p className="card-text text-muted small mb-2">
            Difficulty: <strong className="text-capitalize">{recipe.difficulty || "easy"}</strong>
          </p>
          <p className="card-text text-muted small mb-2">
            Cooking time: {recipe.cooking_time || 0} mins
          </p>
          <p className="card-text text-muted small mb-3">Views: {recipe.view_count || 0}</p>
          <p className="card-text flex-grow-1">{recipe.description || "No description available."}</p>

          <div className="d-flex gap-2 mt-3">
            <Link to={`/recipes/${recipe.id}`} className="btn btn-sm btn-outline-primary">
              Details
            </Link>
            {canEdit && (
              <>
                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={onEdit}>
                  Edit
                </button>
                <button type="button" className="btn btn-sm btn-outline-danger" onClick={onDelete}>
                  Delete
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default RecipeCard;
