
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Heart,
  Package,
  Trash2,
  X,
  ExternalLink,
  ArrowUpDown,
} from "lucide-react";

import "./MyLibrary.css";

const API_URL = "http://localhost:8000/api/products/";

function MyLibrary() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [favouritesOnly, setFavouritesOnly] = useState(false);
  const [sortBy, setSortBy] = useState("newest");

  const [selectedProduct, setSelectedProduct] = useState(null);

  // Fetch products
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Failed to load products.");
      }

      const data = await response.json();
      setProducts(data);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Unique categories
  const categories = useMemo(() => {
    const uniqueCategories = [
      ...new Set(
        products
          .map((product) => product.category)
          .filter(Boolean)
      ),
    ];

    return ["All", ...uniqueCategories.sort()];
  }, [products]);

  // Filter products
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const searchTerm = search.toLowerCase();

      const matchesSearch =
        (product.product_name || "")
          .toLowerCase()
          .includes(searchTerm) ||
        (product.brand || "")
          .toLowerCase()
          .includes(searchTerm);

      const matchesCategory =
        category === "All" || product.category === category;

      const matchesStatus =
        status === "All" || product.usage_status === status;

      const matchesFavourite =
        !favouritesOnly || product.is_favourite;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStatus &&
        matchesFavourite
      );
    });
  }, [products, search, category, status, favouritesOnly]);

  // Sort products
  const sortedProducts = useMemo(() => {
    const sorted = [...filteredProducts];

    switch (sortBy) {
      case "oldest":
        return sorted.sort(
          (a, b) =>
            new Date(a.created_at || 0) -
            new Date(b.created_at || 0)
        );

      case "name_asc":
        return sorted.sort((a, b) =>
          (a.product_name || "").localeCompare(
            b.product_name || ""
          )
        );

      case "name_desc":
        return sorted.sort((a, b) =>
          (b.product_name || "").localeCompare(
            a.product_name || ""
          )
        );

      case "newest":
      default:
        return sorted.sort(
          (a, b) =>
            new Date(b.created_at || 0) -
            new Date(a.created_at || 0)
        );
    }
  }, [filteredProducts, sortBy]);

  // Format dates
  const formatDate = (date) => {
    if (!date) return "Not recorded";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not recorded";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Format status
  const formatStatus = (value) => {
    if (!value) return "Not specified";

    return value
      .split("_")
      .map(
        (word) =>
          word.charAt(0).toUpperCase() + word.slice(1)
      )
      .join(" ");
  };

  // Toggle favourite
  const toggleFavourite = async (product, event) => {
    event?.stopPropagation();

    try {
      const response = await fetch(
        `${API_URL}${product.id}/favourite`,
        { method: "PATCH" }
      );

      if (!response.ok) {
        throw new Error("Could not update favourite.");
      }

      const updatedProduct = await response.json();

      const newFavouriteStatus =
        typeof updatedProduct.is_favourite === "boolean"
          ? updatedProduct.is_favourite
          : !product.is_favourite;

      setProducts((previous) =>
        previous.map((item) =>
          item.id === product.id
            ? { ...item, is_favourite: newFavouriteStatus }
            : item
        )
      );

      setSelectedProduct((previous) =>
        previous?.id === product.id
          ? { ...previous, is_favourite: newFavouriteStatus }
          : previous
      );
    } catch (err) {
      alert(err.message);
    }
  };

  // Delete product
  const deleteProduct = async (product, event) => {
    event?.stopPropagation();

    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.product_name}"?`
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `${API_URL}${product.id}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        throw new Error("Could not delete product.");
      }

      setProducts((previous) =>
        previous.filter((item) => item.id !== product.id)
      );

      if (selectedProduct?.id === product.id) {
        setSelectedProduct(null);
      }
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="library-page">

      {/* Header */}
      <div className="library-heading">
        <div>
          <h1>My Library</h1>
          <p>Your personal collection of beauty products.</p>
        </div>

        <div className="library-total">
          <Package size={20} />
          <span>{products.length} Products</span>
        </div>
      </div>

      {/* Toolbar */}
      <div className="library-toolbar">

        <div className="library-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search products or brands..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="library-filter">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item === "All" ? "All Categories" : item}
              </option>
            ))}
          </select>
        </div>

        <div className="library-filter">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="want_to_try">Want to Try</option>
            <option value="currently_using">Currently Using</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        {/* Sorting */}
        <div className="library-filter">
          <ArrowUpDown size={16} />

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort products"
          >
            <option value="newest">Recently Added</option>
            <option value="oldest">Oldest Added</option>
            <option value="name_asc">Name: A–Z</option>
            <option value="name_desc">Name: Z–A</option>
          </select>
        </div>

        {/* Favourites */}
        <button
          className={`favourites-filter ${
            favouritesOnly ? "active" : ""
          }`}
          onClick={() =>
            setFavouritesOnly((previous) => !previous)
          }
        >
          <Heart
            size={17}
            fill={favouritesOnly ? "currentColor" : "none"}
          />
          Favourites
        </button>
      </div>

      {/* Results */}
      <div className="library-results">
        Showing {sortedProducts.length} of {products.length} products
      </div>

      {loading && (
        <div className="library-empty">
          <p>Loading your products...</p>
        </div>
      )}

      {!loading && error && (
        <div className="library-empty">
          <p>{error}</p>
          <button onClick={fetchProducts}>Try Again</button>
        </div>
      )}

      {!loading && !error && (
        <>
          {sortedProducts.length === 0 ? (
            <div className="library-empty">
              <Package size={42} />
              <h3>No products found</h3>

              <p>
                {products.length === 0
                  ? "Your library is empty. Add products using Product Analyzer."
                  : "Try changing your search or filters."}
              </p>
            </div>
          ) : (
            <div className="library-products">
              {sortedProducts.map((product) => (
                <div
                  className="library-product-card"
                  key={product.id}
                  onClick={() => setSelectedProduct(product)}
                >
                  {/* Product Image */}
                  {product.image_url ? (
                    <img
                      src={product.image_url}
                      alt={product.product_name}
                      className="library-product-image"
                    />
                  ) : (
                    <div className="library-product-placeholder">
                      <Package size={35} />
                    </div>
                  )}

                  {/* Product Details */}
                  <div className="library-product-details">
                    <p>{product.brand || "Unknown Brand"}</p>

                    <h3>{product.product_name}</h3>

                    <span className="library-category">
                      {product.category || "Uncategorized"}
                    </span>

                    <span
                      className={`library-status ${
                        product.usage_status || ""
                      }`}
                    >
                      {formatStatus(product.usage_status)}
                    </span>

                    <p className="library-view-hint">
                      View details
                    </p>
                  </div>

                  {/* Favourite */}
                  <div className="library-favourite">
                    <button
                      className="library-favourite-button"
                      onClick={(e) =>
                        toggleFavourite(product, e)
                      }
                      aria-label="Toggle favourite"
                    >
                      <Heart
                        size={19}
                        color={
                          product.is_favourite
                            ? "#c66f8e"
                            : "#a98b97"
                        }
                        fill={
                          product.is_favourite
                            ? "currentColor"
                            : "none"
                        }
                      />
                    </button>
                  </div>

                  {/* Delete */}
                  <button
                    className="library-delete-button"
                    onClick={(e) => deleteProduct(product, e)}
                    aria-label="Delete product"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Product Details Modal */}
      {selectedProduct && (
        <div
          className="product-modal-overlay"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="product-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="product-modal-header">
              <h2>Product Details</h2>

              <button
                className="product-modal-close"
                onClick={() => setSelectedProduct(null)}
              >
                <X size={21} />
              </button>
            </div>

            <div className="product-modal-content">

              {/* Image */}
              {selectedProduct.image_url ? (
                <img
                  src={selectedProduct.image_url}
                  alt={selectedProduct.product_name}
                  className="product-modal-image"
                />
              ) : (
                <div className="product-modal-placeholder">
                  <Package size={48} />
                </div>
              )}

              <p className="product-modal-brand">
                {selectedProduct.brand || "Unknown Brand"}
              </p>

              <h2>{selectedProduct.product_name}</h2>

              <div className="product-modal-tags">
                <span className="library-category">
                  {selectedProduct.category || "Uncategorized"}
                </span>

                <span
                  className={`library-status ${
                    selectedProduct.usage_status || ""
                  }`}
                >
                  {formatStatus(selectedProduct.usage_status)}
                </span>
              </div>

              {/* Favourite */}
              <button
                className="product-modal-favourite"
                onClick={() => toggleFavourite(selectedProduct)}
              >
                <Heart
                  size={18}
                  fill={
                    selectedProduct.is_favourite
                      ? "currentColor"
                      : "none"
                  }
                />

                {selectedProduct.is_favourite
                  ? "Remove from Favourites"
                  : "Add to Favourites"}
              </button>

              {/* Product Information */}
              <div className="product-modal-section">
                <h3>Product Information</h3>

                <p>
                  <strong>Added On:</strong>{" "}
                  {formatDate(selectedProduct.created_at)}
                </p>

                <p>
                  <strong>Usage Status:</strong>{" "}
                  {formatStatus(selectedProduct.usage_status)}
                </p>

                <p>
                  <strong>Analysis Status:</strong>{" "}
                  {formatStatus(selectedProduct.analysis_status)}
                </p>
              </div>

              {/* Ingredients */}
              <div className="product-modal-section">
                <h3>Ingredients</h3>

                <p>
                  {selectedProduct.ingredients ||
                    "No ingredient information added."}
                </p>
              </div>

              {/* Usage Journal */}
              <div className="product-modal-section">
                <h3>Usage Journal</h3>

                <p>
                  <strong>Start Date:</strong>{" "}
                  {formatDate(selectedProduct.start_date)}
                </p>

                <p>
                  <strong>Starting Quantity:</strong>{" "}
                  {selectedProduct.starting_quantity
                    ? `${selectedProduct.starting_quantity} ${
                        selectedProduct.quantity_unit || ""
                      }`
                    : "Not recorded"}
                </p>

                <p>
                  <strong>Completion Date:</strong>{" "}
                  {formatDate(selectedProduct.completion_date)}
                </p>

                <p>
                  <strong>Completion Decision:</strong>{" "}
                  {formatStatus(selectedProduct.completion_decision)}
                </p>

                <p>
                  <strong>Usage Notes:</strong>{" "}
                  {selectedProduct.usage_notes ||
                    "No usage notes added."}
                </p>
              </div>

              {/* Product Website */}
              {selectedProduct.product_url && (
                <div className="product-modal-section">
                  <a
                    href={selectedProduct.product_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Visit Product Website
                    <ExternalLink size={16} />
                  </a>
                </div>
              )}

              {/* Delete */}
              <button
                className="library-delete-button"
                onClick={() => deleteProduct(selectedProduct)}
              >
                <Trash2 size={17} />
                Delete Product
              </button>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MyLibrary;
