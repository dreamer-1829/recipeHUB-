import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Loader from "../components/Loader";
import { getRecipeDetailsApi, parseError, updateRecipeApi } from "../services/api";

function EditRecipe() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    ingredients: "",
    cooking_steps: "",
    cooking_time: "",
    difficulty: "easy",
    is_active: true,
    image: null,
    existingImageUrl: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadRecipe() {
      try {
        const data = await getRecipeDetailsApi(id);
        if (active) {
          setFormData({
            title: data.title || "",
            description: data.description || "",
            ingredients: data.ingredients || "",
            cooking_steps: data.cooking_steps || "",
            cooking_time: data.cooking_time || 0,
            difficulty: data.difficulty || "easy",
            is_active: Boolean(data.is_active),
            image: null,
            existingImageUrl: data.image_url || "",
          });
        }
      } catch (requestError) {
        if (active) {
          setError(parseError(requestError, "Failed to load recipe."));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadRecipe();
    return () => {
      active = false;
    };
  }, [id]);

  function handleChange(event) {
    const { name, value, type, checked, files } = event.target;
    if (type === "checkbox") {
      setFormData((current) => ({ ...current, [name]: checked }));
      return;
    }
    if (type === "file") {
      setFormData((current) => ({ ...current, [name]: files?.[0] || null }));
      return;
    }
    setFormData((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");

    const payload = new FormData();
    payload.append("title", formData.title.trim());
    payload.append("description", formData.description.trim());
    payload.append("ingredients", formData.ingredients.trim());
    payload.append("cooking_steps", formData.cooking_steps.trim());
    payload.append("cooking_time", formData.cooking_time || 0);
    payload.append("difficulty", formData.difficulty);
    payload.append("is_active", String(formData.is_active));
    if (formData.image) {
      payload.append("image", formData.image);
    }

    try {
      await updateRecipeApi(id, payload);
      navigate(`/recipes/${id}`, {
        replace: true,
        state: { message: "Recipe updated successfully." },
      });
    } catch (requestError) {
      setError(parseError(requestError, "Failed to update recipe."));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <Loader message="Loading recipe..." />;
  }

  return (
    <div className="row justify-content-center">
      <div className="col-xl-8">
        <div className="card shadow-sm">
          <div className="card-body">
            <h1 className="h4 mb-3">Edit Recipe</h1>
            {error && <div className="alert alert-danger">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-8">
                  <label className="form-label">Recipe Title</label>
                  <input
                    name="title"
                    className="form-control"
                    value={formData.title}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Cooking Time (mins)</label>
                  <input
                    name="cooking_time"
                    type="number"
                    min="0"
                    className="form-control"
                    value={formData.cooking_time}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Difficulty</label>
                  <select
                    name="difficulty"
                    className="form-select"
                    value={formData.difficulty}
                    onChange={handleChange}
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label">Replace Image</label>
                  <input name="image" type="file" accept="image/*" className="form-control" onChange={handleChange} />
                </div>
                {formData.existingImageUrl && (
                  <div className="col-12">
                    <img
                      src={formData.existingImageUrl}
                      alt="Current recipe"
                      className="img-thumbnail"
                      style={{ maxHeight: "180px" }}
                    />
                  </div>
                )}
                <div className="col-12">
                  <label className="form-label">Description</label>
                  <textarea
                    name="description"
                    rows="2"
                    className="form-control"
                    value={formData.description}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-12">
                  <label className="form-label">Ingredients</label>
                  <textarea
                    name="ingredients"
                    rows="4"
                    className="form-control"
                    value={formData.ingredients}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-12">
                  <label className="form-label">Cooking Steps</label>
                  <textarea
                    name="cooking_steps"
                    rows="6"
                    className="form-control"
                    value={formData.cooking_steps}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-12">
                  <div className="form-check">
                    <input
                      id="is_active"
                      name="is_active"
                      type="checkbox"
                      className="form-check-input"
                      checked={formData.is_active}
                      onChange={handleChange}
                    />
                    <label htmlFor="is_active" className="form-check-label">
                      Mark as active
                    </label>
                  </div>
                </div>
              </div>

              <div className="d-flex gap-2 mt-4">
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Saving..." : "Update Recipe"}
                </button>
                <button type="button" className="btn btn-outline-secondary" onClick={() => navigate(-1)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EditRecipe;
