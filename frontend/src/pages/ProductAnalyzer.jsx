
import { useEffect, useState } from "react";
import {
  Plus,
  Package,
  CheckCircle,
  AlertCircle,
  Heart,
  Pencil,
  Trash2,
  X,
  Save,
  RefreshCw,
  RotateCcw,
  Sparkles,
  AlertTriangle,
  Info,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import "./ProductAnalyzer.css";

const API_URL = "http://localhost:8000/api/products/";
const PROFILE_URL = "http://localhost:8000/api/profile/";

const initialForm = {
  product_name: "",
  brand: "",
  category: "Skincare",
  product_url: "",
  ingredients: "",
  price: "",
  suitable_skin_types: "",
  target_concerns: "",
  fragrance_notes: "",
};

const getErrorMessage = (data, fallback) => {
  if (typeof data?.detail === "string") return data.detail;

  if (Array.isArray(data?.detail)) {
    return data.detail.map((item) => item.msg).join(", ");
  }

  return fallback;
};

const splitList = (value) =>
  (value || "")
    .split(/[,;\n]+/)
    .map((item) => item.trim())
    .filter(Boolean);

const getProductPayload = (form) => ({
  product_name: form.product_name,
  brand: form.brand,
  category: form.category,
  product_url: form.product_url,
  image_url: "",
  ingredients: form.ingredients,
  price: form.price === "" ? null : Number(form.price),
  suitable_skin_types: splitList(form.suitable_skin_types),
  target_concerns: splitList(form.target_concerns),
  fragrance_notes: splitList(form.fragrance_notes),
});

const getIngredientWarnings = (productIngredients, avoidIngredients) => {
  if (!productIngredients || !avoidIngredients) return [];

  const productList = productIngredients
    .split(/[,;\n]+/)
    .map((item) => item.trim())
    .filter(Boolean);

  const avoidList = avoidIngredients
    .split(/[,;\n]+/)
    .map((item) => item.trim())
    .filter(Boolean);

  return avoidList.filter((avoidItem) =>
    productList.some((ingredient) =>
      ingredient.toLowerCase().includes(avoidItem.toLowerCase())
    )
  );
};

const formatList = (items) =>
  Array.isArray(items) && items.length > 0
    ? items.join(", ")
    : "Not provided";

function ProductAnalyzer() {
  const [form, setForm] = useState(initialForm);
  const [products, setProducts] = useState([]);
  const [profile, setProfile] = useState(null);

  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(initialForm);
  const [busyId, setBusyId] = useState(null);

  const [decisions, setDecisions] = useState({});
  const [suitabilityResults, setSuitabilityResults] = useState({});
  const [suitabilityLoadingId, setSuitabilityLoadingId] = useState(null);
  const [suitabilityErrors, setSuitabilityErrors] = useState({});
  const [expandedSuitability, setExpandedSuitability] = useState({});

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Fetch products
  const fetchProducts = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(API_URL);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, "Unable to retrieve products.")
        );
      }

      setProducts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch Beauty Profile
  const fetchProfile = async () => {
    setProfileLoading(true);
    setProfileError("");

    try {
      const response = await fetch(PROFILE_URL);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, "Unable to retrieve your beauty profile.")
        );
      }

      setProfile(data);
    } catch (err) {
      setProfileError(err.message);
    } finally {
      setProfileLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchProfile();
  }, []);

  // Add form changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Edit form changes
  const handleEditChange = (event) => {
    const { name, value } = event.target;

    setEditForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Add product
  const handleSubmit = async (event) => {
    event.preventDefault();

    setSubmitting(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(getProductPayload(form)),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, "Could not save the product.")
        );
      }

      setProducts((previous) => [data, ...previous]);
      setForm(initialForm);
      setMessage("Product successfully added to GlowLog!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Open edit form
  const startEditing = (product) => {
    setEditingId(product.id);

    setEditForm({
      product_name: product.product_name || "",
      brand: product.brand || "",
      category: product.category || "Skincare",
      product_url: product.product_url || "",
      ingredients: product.ingredients || "",
      price: product.price ?? "",
      suitable_skin_types: (product.suitable_skin_types || []).join(", "),
      target_concerns: (product.target_concerns || []).join(", "),
      fragrance_notes: (product.fragrance_notes || []).join(", "),
    });

    setMessage("");
    setError("");
  };

  // Save edited product
  const saveEdit = async (event, productId) => {
    event.preventDefault();

    setBusyId(productId);
    setMessage("");
    setError("");

    try {
      const response = await fetch(`${API_URL}${productId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(getProductPayload(editForm)),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, "Could not update the product.")
        );
      }

      setProducts((previous) =>
        previous.map((product) =>
          product.id === productId ? data : product
        )
      );

      setSuitabilityResults((previous) => {
        const updated = { ...previous };
        delete updated[productId];
        return updated;
      });

      setEditingId(null);
      setMessage("Product details updated successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  // Check product suitability
  const checkSuitability = async (productId) => {
    setSuitabilityLoadingId(productId);

    setSuitabilityErrors((previous) => ({
      ...previous,
      [productId]: "",
    }));

    try {
      const response = await fetch(
        `${API_URL}${productId}/suitability`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, "Could not analyze product suitability.")
        );
      }

      setSuitabilityResults((previous) => ({
        ...previous,
        [productId]: data,
      }));

      setExpandedSuitability((previous) => ({
        ...previous,
        [productId]: true,
      }));
    } catch (err) {
      setSuitabilityErrors((previous) => ({
        ...previous,
        [productId]: err.message,
      }));
    } finally {
      setSuitabilityLoadingId(null);
    }
  };

  // Toggle suitability result visibility
  const toggleSuitability = (productId) => {
    setExpandedSuitability((previous) => ({
      ...previous,
      [productId]: !previous[productId],
    }));
  };

  // Toggle favourite
  const toggleFavourite = async (productId) => {
    setBusyId(productId);
    setMessage("");
    setError("");

    try {
      const response = await fetch(
        `${API_URL}${productId}/favourite`,
        { method: "PATCH" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, "Could not update favourite.")
        );
      }

      setProducts((previous) =>
        previous.map((product) =>
          product.id === productId ? data : product
        )
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  // Update usage status
  const updateUsageStatus = async (productId, usageStatus) => {
    setBusyId(productId);
    setMessage("");
    setError("");

    try {
      const response = await fetch(`${API_URL}${productId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          usage_status: usageStatus,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, "Could not update usage status.")
        );
      }

      setProducts((previous) =>
        previous.map((product) =>
          product.id === productId ? data : product
        )
      );

      setMessage("Usage status updated.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  // Complete product
  const completeProduct = async (productId) => {
    const decision = decisions[productId] || "undecided";

    setBusyId(productId);
    setMessage("");
    setError("");

    try {
      const response = await fetch(
        `${API_URL}${productId}/complete?decision=${decision}`,
        { method: "PATCH" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, "Could not complete the product.")
        );
      }

      setProducts((previous) =>
        previous.map((product) =>
          product.id === productId ? data : product
        )
      );

      setMessage("Completion decision saved.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  // Delete product
  const deleteProduct = async (product) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${product.product_name}"?`
    );

    if (!confirmed) return;

    setBusyId(product.id);
    setMessage("");
    setError("");

    try {
      const response = await fetch(`${API_URL}${product.id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, "Could not delete the product.")
        );
      }

      setProducts((previous) =>
        previous.filter((item) => item.id !== product.id)
      );

      setSuitabilityResults((previous) => {
        const updated = { ...previous };
        delete updated[product.id];
        return updated;
      });

      if (editingId === product.id) {
        setEditingId(null);
      }

      setMessage("Product deleted successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="analyzer-page">
      <section className="analyzer-heading">
        <p className="eyebrow">DISCOVER WHAT WORKS FOR YOU</p>
        <h1>
          Product <span>Analyzer.</span>
        </h1>
        <p>
          Manage your beauty collection, compare products with your
          preferences, and keep track of your favourites.
        </p>
      </section>

      {(message || error) && (
        <div className={error ? "analyzer-error" : "analyzer-success"}>
          {error ? <AlertCircle size={17} /> : <CheckCircle size={17} />}
          {error || message}

          <button
            type="button"
            className="analyzer-message-close"
            onClick={() => {
              setMessage("");
              setError("");
            }}
            aria-label="Dismiss message"
          >
            <X size={15} />
          </button>
        </div>
      )}

      <div className="analyzer-layout">
        {/* ADD PRODUCT FORM */}
        <section className="analyzer-form-card">
          <div className="analyzer-section-heading">
            <div className="analyzer-icon">
              <Plus size={21} />
            </div>
            <div>
              <h2>Add a product</h2>
              <p>Enter product details and suitability attributes.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="analyzer-field">
              <label htmlFor="product_name">Product name *</label>
              <input
                id="product_name"
                name="product_name"
                value={form.product_name}
                onChange={handleChange}
                placeholder="e.g. Niacinamide 10% Face Serum"
                required
              />
            </div>

            <div className="analyzer-field">
              <label htmlFor="brand">Brand</label>
              <input
                id="brand"
                name="brand"
                value={form.brand}
                onChange={handleChange}
                placeholder="e.g. Minimalist"
              />
            </div>

            <div className="analyzer-field">
              <label htmlFor="category">Category</label>
              <select
                id="category"
                name="category"
                value={form.category}
                onChange={handleChange}
              >
                <option>Skincare</option>
                <option>Makeup</option>
                <option>Haircare</option>
                <option>Fragrance</option>
                <option>Bodycare</option>
                <option>Other</option>
              </select>
            </div>

            <div className="analyzer-field">
              <label htmlFor="product_url">Product URL</label>
              <input
                id="product_url"
                name="product_url"
                type="url"
                value={form.product_url}
                onChange={handleChange}
                placeholder="https://example.com/product"
              />
            </div>

            <div className="analyzer-field">
              <label htmlFor="price">Price (₹)</label>
              <input
                id="price"
                name="price"
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={handleChange}
                placeholder="e.g. 599"
              />
            </div>

            <div className="analyzer-field">
              <label htmlFor="suitable_skin_types">
                Suitable skin types
              </label>
              <input
                id="suitable_skin_types"
                name="suitable_skin_types"
                value={form.suitable_skin_types}
                onChange={handleChange}
                placeholder="Oily, Dry, Combination, Sensitive"
              />
              <span className="analyzer-hint">
                Separate entries with commas. Use All if applicable.
              </span>
            </div>

            <div className="analyzer-field">
              <label htmlFor="target_concerns">Target concerns</label>
              <input
                id="target_concerns"
                name="target_concerns"
                value={form.target_concerns}
                onChange={handleChange}
                placeholder="Acne, Dark Spots, Oiliness"
              />
              <span className="analyzer-hint">
                Enter the concerns mentioned in the product information.
              </span>
            </div>

            <div className="analyzer-field">
              <label htmlFor="fragrance_notes">Fragrance notes</label>
              <input
                id="fragrance_notes"
                name="fragrance_notes"
                value={form.fragrance_notes}
                onChange={handleChange}
                placeholder="Floral, Vanilla, Unscented"
              />
              <span className="analyzer-hint">
                Enter known fragrance notes or Unscented.
              </span>
            </div>

            <div className="analyzer-field">
              <label htmlFor="ingredients">Ingredients</label>
              <textarea
                id="ingredients"
                name="ingredients"
                value={form.ingredients}
                onChange={handleChange}
                placeholder="Enter the ingredient list if available..."
                rows={4}
              />
              <span className="analyzer-hint">
                Ingredient information is used for your preference check.
              </span>
            </div>

            <button
              type="submit"
              className="analyzer-submit"
              disabled={submitting}
            >
              <Plus size={18} />
              {submitting ? "Saving product..." : "Add to GlowLog"}
            </button>
          </form>
        </section>

        {/* SAVED PRODUCTS */}
        <section className="analyzer-products-card">
          <div className="analyzer-section-heading">
            <div className="analyzer-icon">
              <Package size={21} />
            </div>
            <div>
              <h2>Your products</h2>
              <p>Manage and compare your saved beauty products.</p>
            </div>
          </div>

          <div className="analyzer-product-count">
            <span>{products.length}</span>
            <p>Products in your collection</p>
          </div>

          {loading ? (
            <p className="analyzer-empty">Loading your products...</p>
          ) : products.length === 0 ? (
            <div className="analyzer-empty">
              <Package size={30} />
              <p>No products added yet.</p>
              <span>Your saved products will appear here.</span>
            </div>
          ) : (
            <div className="analyzer-product-list">
              {products.map((product) => {
                const ingredientWarnings = getIngredientWarnings(
                  product.ingredients,
                  profile?.avoid_ingredients
                );

                const suitability = suitabilityResults[product.id];
                const isExpanded = expandedSuitability[product.id];

                return (
                  <article
                    className="analyzer-product-item"
                    key={product.id}
                  >
                    {editingId === product.id ? (
                      <form
                        className="analyzer-edit-form"
                        onSubmit={(event) => saveEdit(event, product.id)}
                      >
                        <div className="analyzer-edit-heading">
                          <h3>Edit product</h3>
                          <button
                            type="button"
                            className="analyzer-icon-button"
                            onClick={() => setEditingId(null)}
                            aria-label="Cancel editing"
                          >
                            <X size={17} />
                          </button>
                        </div>

                        <div className="analyzer-field">
                          <label>Product name *</label>
                          <input
                            name="product_name"
                            value={editForm.product_name}
                            onChange={handleEditChange}
                            required
                          />
                        </div>

                        <div className="analyzer-field">
                          <label>Brand</label>
                          <input
                            name="brand"
                            value={editForm.brand}
                            onChange={handleEditChange}
                          />
                        </div>

                        <div className="analyzer-field">
                          <label>Category</label>
                          <select
                            name="category"
                            value={editForm.category}
                            onChange={handleEditChange}
                          >
                            <option>Skincare</option>
                            <option>Makeup</option>
                            <option>Haircare</option>
                            <option>Fragrance</option>
                            <option>Bodycare</option>
                            <option>Other</option>
                          </select>
                        </div>

                        <div className="analyzer-field">
                          <label>Product URL</label>
                          <input
                            name="product_url"
                            type="url"
                            value={editForm.product_url}
                            onChange={handleEditChange}
                          />
                        </div>

                        <div className="analyzer-field">
                          <label>Price (₹)</label>
                          <input
                            name="price"
                            type="number"
                            min="0"
                            step="0.01"
                            value={editForm.price}
                            onChange={handleEditChange}
                          />
                        </div>

                        <div className="analyzer-field">
                          <label>Suitable skin types</label>
                          <input
                            name="suitable_skin_types"
                            value={editForm.suitable_skin_types}
                            onChange={handleEditChange}
                            placeholder="Oily, Dry, Combination"
                          />
                        </div>

                        <div className="analyzer-field">
                          <label>Target concerns</label>
                          <input
                            name="target_concerns"
                            value={editForm.target_concerns}
                            onChange={handleEditChange}
                            placeholder="Acne, Dark Spots"
                          />
                        </div>

                        <div className="analyzer-field">
                          <label>Fragrance notes</label>
                          <input
                            name="fragrance_notes"
                            value={editForm.fragrance_notes}
                            onChange={handleEditChange}
                            placeholder="Floral, Vanilla, Unscented"
                          />
                        </div>

                        <div className="analyzer-field">
                          <label>Ingredients</label>
                          <textarea
                            name="ingredients"
                            rows={3}
                            value={editForm.ingredients}
                            onChange={handleEditChange}
                          />
                        </div>

                        <button
                          type="submit"
                          className="analyzer-submit"
                          disabled={busyId === product.id}
                        >
                          <Save size={16} />
                          {busyId === product.id
                            ? "Saving..."
                            : "Save changes"}
                        </button>
                      </form>
                    ) : (
                      <>
                        <div className="analyzer-product-top">
                          <div className="analyzer-product-icon">
                            <Package size={20} />
                          </div>

                          <div className="analyzer-product-details">
                            <h3>{product.product_name}</h3>
                            <p>
                              {product.brand || "Unknown brand"} ·{" "}
                              {product.category || "Uncategorized"}
                            </p>

                            <span className="analyzer-status">
                              {(product.usage_status || "want_to_try")
                                .replaceAll("_", " ")}
                            </span>

                            {product.usage_status === "completed" && (
                              <span className="analyzer-decision">
                                Decision:{" "}
                                {product.completion_decision || "undecided"}
                              </span>
                            )}

                            {product.price !== null &&
                              product.price !== undefined && (
                                <p className="analyzer-product-price">
                                  ₹{Number(product.price).toLocaleString("en-IN")}
                                </p>
                              )}
                          </div>

                          <button
                            type="button"
                            className={`analyzer-favourite ${
                              product.is_favourite ? "favourite-active" : ""
                            }`}
                            onClick={() => toggleFavourite(product.id)}
                            disabled={busyId === product.id}
                            aria-label={
                              product.is_favourite
                                ? "Remove from favourites"
                                : "Add to favourites"
                            }
                            title="Toggle favourite"
                          >
                            <Heart
                              size={19}
                              fill={
                                product.is_favourite
                                  ? "currentColor"
                                  : "none"
                              }
                            />
                          </button>
                        </div>

                        {/* PRODUCT ATTRIBUTES */}
                        <div className="analyzer-product-attributes">
                          <div>
                            <strong>Skin types</strong>
                            <span>
                              {formatList(product.suitable_skin_types)}
                            </span>
                          </div>
                          <div>
                            <strong>Target concerns</strong>
                            <span>
                              {formatList(product.target_concerns)}
                            </span>
                          </div>
                          <div>
                            <strong>Fragrance</strong>
                            <span>
                              {formatList(product.fragrance_notes)}
                            </span>
                          </div>
                        </div>

                        {/* INGREDIENT PREFERENCE CHECKER */}
                        <div className="ingredient-check-section">
                          {profileLoading ? (
                            <div className="ingredient-check-result">
                              Checking your beauty profile...
                            </div>
                          ) : profileError ? (
                            <div className="ingredient-check-result ingredient-check-warning">
                              Unable to check ingredients because your profile
                              could not be loaded.
                            </div>
                          ) : !profile?.avoid_ingredients?.trim() ? (
                            <div className="ingredient-check-result">
                              No ingredients to avoid listed in your Beauty
                              Profile.
                            </div>
                          ) : !product.ingredients?.trim() ? (
                            <div className="ingredient-check-result">
                              Add the product's ingredient list to check it
                              against your preferences.
                            </div>
                          ) : ingredientWarnings.length > 0 ? (
                            <div className="ingredient-check-result ingredient-check-warning">
                              <AlertCircle size={16} />
                              <div>
                                <strong>Ingredient matches found</strong>
                                <p>{ingredientWarnings.join(", ")}</p>
                                <span>
                                  Review these ingredients against your
                                  preferences.
                                </span>
                              </div>
                            </div>
                          ) : (
                            <div className="ingredient-check-result ingredient-check-safe">
                              <CheckCircle size={16} />
                              No direct matches found in your avoid list.
                            </div>
                          )}
                        </div>

                        {/* SUITABILITY CHECK */}
                        <div className="analyzer-suitability">
                          <button
                            type="button"
                            className="analyzer-suitability-button"
                            onClick={() => checkSuitability(product.id)}
                            disabled={
                              suitabilityLoadingId === product.id ||
                              profileLoading
                            }
                          >
                            <Sparkles size={16} />
                            {suitabilityLoadingId === product.id
                              ? "Analyzing..."
                              : suitability
                              ? "Recheck Suitability"
                              : "Check Suitability"}
                          </button>

                          {suitabilityErrors[product.id] && (
                            <div className="analyzer-suitability-error">
                              <AlertCircle size={16} />
                              {suitabilityErrors[product.id]}
                            </div>
                          )}

                          {suitability && (
                            <div className="analyzer-suitability-result">
                              <button
                                type="button"
                                className="analyzer-suitability-toggle"
                                onClick={() => toggleSuitability(product.id)}
                              >
                                <span>
                                  <Sparkles size={16} />
                                  Suitability Analysis
                                </span>
                                {isExpanded ? (
                                  <ChevronUp size={17} />
                                ) : (
                                  <ChevronDown size={17} />
                                )}
                              </button>

                              {isExpanded && (
                                <div className="analyzer-suitability-content">
                                  <div className="analyzer-suitability-status">
                                    <span>Status</span>
                                    <strong
                                      className={`suitability-status-${suitability.status
                                        .toLowerCase()
                                        .replaceAll(" ", "-")}`}
                                    >
                                      {suitability.status}
                                    </strong>
                                  </div>

                                  {suitability.reasons?.length > 0 && (
                                    <div className="suitability-group suitability-reasons">
                                      <h4>
                                        <CheckCircle size={15} />
                                        Preference observations
                                      </h4>
                                      <ul>
                                        {suitability.reasons.map(
                                          (reason, index) => (
                                            <li key={index}>{reason}</li>
                                          )
                                        )}
                                      </ul>
                                    </div>
                                  )}

                                  {suitability.warnings?.length > 0 && (
                                    <div className="suitability-group suitability-warnings">
                                      <h4>
                                        <AlertTriangle size={15} />
                                        Items to review
                                      </h4>
                                      <ul>
                                        {suitability.warnings.map(
                                          (warning, index) => (
                                            <li key={index}>{warning}</li>
                                          )
                                        )}
                                      </ul>
                                    </div>
                                  )}

                                  {suitability.missing_information?.length > 0 && (
                                    <div className="suitability-group suitability-missing">
                                      <h4>
                                        <Info size={15} />
                                        Missing information
                                      </h4>
                                      <ul>
                                        {suitability.missing_information.map(
                                          (item, index) => (
                                            <li key={index}>{item}</li>
                                          )
                                        )}
                                      </ul>
                                    </div>
                                  )}

                                  <p className="analyzer-suitability-disclaimer">
                                    {suitability.disclaimer}
                                  </p>
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        {/* PRODUCT ACTIONS */}
                        <div className="analyzer-product-actions">
                          <button
                            type="button"
                            onClick={() => startEditing(product)}
                            disabled={busyId === product.id}
                          >
                            <Pencil size={15} />
                            Edit
                          </button>

                          <button
                            type="button"
                            className="analyzer-delete"
                            onClick={() => deleteProduct(product)}
                            disabled={busyId === product.id}
                          >
                            <Trash2 size={15} />
                            Delete
                          </button>
                        </div>

                        {/* USAGE TRACKING */}
                        <div className="analyzer-usage-controls">
                          <label>Usage status</label>

                          {product.usage_status !== "completed" ? (
                            <div className="analyzer-usage-row">
                              <select
                                value={
                                  product.usage_status || "want_to_try"
                                }
                                onChange={(event) =>
                                  updateUsageStatus(
                                    product.id,
                                    event.target.value
                                  )
                                }
                                disabled={busyId === product.id}
                              >
                                <option value="want_to_try">
                                  Want to try
                                </option>
                                <option value="currently_using">
                                  Currently using
                                </option>
                              </select>
                            </div>
                          ) : (
                            <div className="analyzer-completed-label">
                              <CheckCircle size={15} />
                              Product completed
                            </div>
                          )}

                          {product.usage_status !== "completed" ? (
                            <div className="analyzer-completion-row">
                              <select
                                value={
                                  decisions[product.id] || "undecided"
                                }
                                onChange={(event) =>
                                  setDecisions((previous) => ({
                                    ...previous,
                                    [product.id]: event.target.value,
                                  }))
                                }
                                disabled={busyId === product.id}
                              >
                                <option value="repurchase">
                                  Repurchase
                                </option>
                                <option value="quit">Quit</option>
                                <option value="undecided">
                                  Undecided
                                </option>
                              </select>

                              <button
                                type="button"
                                onClick={() => completeProduct(product.id)}
                                disabled={busyId === product.id}
                              >
                                <CheckCircle size={15} />
                                Complete
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              className="analyzer-undo"
                              onClick={() =>
                                updateUsageStatus(
                                  product.id,
                                  "currently_using"
                                )
                              }
                              disabled={busyId === product.id}
                            >
                              <RotateCcw size={14} />
                              Reopen product
                            </button>
                          )}
                        </div>
                      </>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          <button
            type="button"
            className="analyzer-refresh"
            onClick={fetchProducts}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh products
          </button>
        </section>
      </div>
    </div>
  );
}

export default ProductAnalyzer;
