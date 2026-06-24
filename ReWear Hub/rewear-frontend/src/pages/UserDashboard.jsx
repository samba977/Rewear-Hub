// src/pages/UserDashboard.jsx
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "../styles/UserDashboard.css";

const API_BASE =
  (typeof import.meta !== "undefined" &&
    import.meta.env &&
    import.meta.env.VITE_API_URL) ||
  (typeof process !== "undefined" &&
    process.env &&
    process.env.REACT_APP_API_URL) ||
  "http://localhost:8080";

const UserDashboard = () => {
  const [user, setUser] = useState(null);
  const [myProducts, setMyProducts] = useState([]);
  const [editProductId, setEditProductId] = useState(null);
  const [formData, setFormData] = useState({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const token = useMemo(
    () => JSON.parse(localStorage.getItem("auth"))?.token || "",
    []
  );

  const authHeader = useMemo(
    () => (token ? { Authorization: `Bearer ${token}` } : {}),
    [token]
  );

  const imgUrl = (path) => {
    if (!path) return `${API_BASE}/default.png`;
    if (/^https?:\/\//i.test(path)) return path;
    return `${API_BASE}${path}`;
  };

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        if (!token) {
          setMessage("You must be logged in to view dashboard.");
          return;
        }
        const { data } = await axios.get("/api/v1/users/dashboard", {
          headers: authHeader,
        });

        setUser(data?.user || null);
        setMyProducts(Array.isArray(data?.products) ? data.products : []);
      } catch (error) {
        setMessage(
          error?.response?.status === 401
            ? "Unauthorized: Please log in again."
            : "Failed to load dashboard data."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [token, authHeader]);

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      await axios.delete(`/api/v1/products/${productId}`, {
        headers: authHeader,
      });
      setMyProducts((prev) => prev.filter((p) => p._id !== productId));
      setMessage("Product deleted successfully");
      setTimeout(() => setMessage(""), 2200);
    } catch (_) {
      setMessage("Failed to delete product");
      setTimeout(() => setMessage(""), 2200);
    }
  };

  const handleEditClick = (product) => {
    setEditProductId(product._id);
    setFormData({
      title: product.title,
      price: product.price,
      condition: product.condition,
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveEdit = async (productId) => {
    try {
      await axios.put(`/api/v1/products/${productId}`, formData, {
        headers: authHeader,
      });
      setMyProducts((prev) =>
        prev.map((p) => (p._id === productId ? { ...p, ...formData } : p))
      );
      setMessage("Product updated successfully");
      setEditProductId(null);
      setTimeout(() => setMessage(""), 2200);
    } catch (err) {
      setMessage("Failed to update product");
      setTimeout(() => setMessage(""), 2200);
    }
  };

  if (loading) {
    return (
      <div className="user-dashboard">
        <div className="loading-skeleton" />
      </div>
    );
  }

  return (
    <div className="user-dashboard">
      <header className="dashboard-header">
        <div>
          <h1 className="dashboard-heading">
            Welcome, {user?.fullName || "User"}
          </h1>
          <p className="subtext">{user?.email}</p>
        </div>

        <div className="stats">
          <div className="stat">
            <span className="stat-number">{myProducts.length}</span>
            <span className="stat-label">Active Listings</span>
          </div>
        </div>
      </header>

      {message && <p className="dashboard-message">{message}</p>}

      {/* My Products */}
      <section className="dashboard-section">
        <div className="section-head">
          <h2>My Listed Products</h2>
        </div>

        <div className="card-list">
          {myProducts.length === 0 ? (
            <p className="empty-message">You haven't listed any products yet.</p>
          ) : (
            myProducts.map((product) => (
              <article className="card" key={product._id}>
                <div className="thumb large">
                  <img
                    src={imgUrl(product?.photos?.[0])}
                    alt={product?.title || "Product Image"}
                    loading="lazy"
                  />
                </div>

                <div className="card-info">
                  {editProductId === product._id ? (
                    <>
                      <input
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        placeholder="Product Title"
                      />
                      <input
                        type="number"
                        name="price"
                        value={formData.price}
                        onChange={handleChange}
                        placeholder="Price"
                      />
                      <select
                        name="condition"
                        value={formData.condition}
                        onChange={handleChange}
                      >
                        <option value="new">New</option>
                        <option value="used">Used</option>
                      </select>
                      <div className="actions">
                        <button
                          className="edit-btn"
                          onClick={() => handleSaveEdit(product._id)}
                        >
                          Save
                        </button>
                        <button
                          className="delete-btn"
                          onClick={() => setEditProductId(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <h3 className="title">{product?.title}</h3>
                      <div className="meta">
                        <span className="price">Rs. {product?.price}</span>
                        {product?.condition && (
                          <span
                            className={`badge ${
                              product.condition === "new" ? "green" : "blue"
                            }`}
                          >
                            {product.condition}
                          </span>
                        )}
                      </div>
                      <div className="actions">
                        <button
                          className="edit-btn"
                          onClick={() => handleEditClick(product)}
                        >
                          Edit
                        </button>
                        <button
                          className="delete-btn"
                          onClick={() => handleDeleteProduct(product._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
};

export default UserDashboard;
