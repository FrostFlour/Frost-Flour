import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { addCartItem } from "../../api/cart.api";
import { listCategories } from "../../api/category.api";
import { apiFetch, API_BASE_URL } from "../../api/client";

export default function CatalogPage() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [message, setMessage] = useState("");
  const [loadError, setLoadError] = useState("");
  const [addError, setAddError] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingId, setLoadingId] = useState(null);
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");

  const displayProducts = (selectedCategory = category) => {
    const url = `/api/products?category=${selectedCategory}&search=${encodeURIComponent(search)}`;
    setLoading(true);
    return apiFetch(url)
      .then((data) => {
        setLoadError("");
        setProducts(data.products);
      })
      .catch((requestError) => setLoadError(requestError.message || "Failed to load products"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    apiFetch("/api/products")
      .then((data) => {
        setLoadError("");
        setProducts(data.products);
      })
      .catch((requestError) => setLoadError(requestError.message || "Failed to load products"))
      .finally(() => setLoading(false));
    listCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  const handleCategoryChange = (e) => {
    setCategory(e.target.value);
    displayProducts(e.target.value);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    displayProducts();
  };

  const handleAdd = async (productId) => {
    setLoadingId(productId);
    setMessage("");
    setAddError("");
    try {
      await addCartItem(productId);
      setMessage("Product added to your cart.");
    } catch (requestError) {
      if (requestError.message.includes("log in")) {
        navigate("/login");
        return;
      }
      setAddError(requestError.message || "Failed to add product to cart");
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <section className="shop-page">
      <div className="shop-heading">
        <p className="shop-eyebrow">FRESH FROM THE OVEN</p>
        <h2>Our treats</h2>
        <p>Choose something sweet and add it to your cart.</p>
      </div>
      <form className="catalog-filters" onSubmit={handleSearch}>
        <select value={category} onChange={handleCategoryChange}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>
        <input
          type="text"
          placeholder="Search a pastry..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="submit">Search</button>
      </form>
      {message && <p className="shop-message">{message}</p>}
      {addError && <p className="shop-error">{addError}</p>}
      {loadError && <p className="shop-error">{loadError} <button type="button" onClick={() => displayProducts()}>Retry</button></p>}
      {loading && <p className="shop-empty">Loading products...</p>}
      <div className="product-grid">
        {products.map((product) => (
          <article className="product-card" key={product._id}>
            {product.image ? (
              <img src={`${API_BASE_URL}${product.image}`} alt={product.name} />
            ) : (
              <div className="product-placeholder" aria-hidden="true">🧁</div>
            )}
            <h3>{product.name}</h3>
            <Link className="product-details-link" to={`/products/${product._id}`}>View details</Link>
            <strong>{product.price.toFixed(2)} TND</strong>
            <button type="button" onClick={() => handleAdd(product._id)} disabled={loadingId === product._id}>
              {loadingId === product._id ? "Adding..." : "Add to cart"}
            </button>
          </article>
        ))}
      </div>
      {!loading && !loadError && products.length === 0 && <p className="shop-empty">No products found.</p>}
    </section>
  );
}
