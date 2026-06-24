// src/pages/Admin/AdminProductsPage.jsx
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import '../../styles/AdminProductsPage.css';

// ✅ Use CRA/Webpack env. Remove import.meta to avoid the webpack warning.
const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:8080';

const AdminProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [message, setMessage] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState('');

  const token = useMemo(
    () => JSON.parse(localStorage.getItem('auth'))?.token || '',
    []
  );

  const authHeaders = useMemo(
    () => ({ Authorization: `Bearer ${token}` }),
    [token]
  );

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await axios.get(`${API_BASE}/api/v1/admin/products`, {
        headers: authHeaders,
      });
      setProducts(Array.isArray(data) ? data : data?.products || []);
    } catch (err) {
      setError(
        err?.response?.data?.message || err?.message || 'Failed to load products.'
      );
    } finally {
      setLoading(false);
    }
  }, [authHeaders]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleDelete = async (productId) => {
    if (!window.confirm('Delete this product?')) return;
    setDeleting(productId);
    setMessage('');
    setError('');
    try {
      await axios.delete(`${API_BASE}/api/v1/admin/products/${productId}`, {
        headers: authHeaders,
      });
      setProducts((prev) => prev.filter((p) => p._id !== productId));
      setMessage('Product deleted successfully');
    } catch (err) {
      setError(
        err?.response?.data?.message || err?.message || 'Failed to delete product.'
      );
    } finally {
      setDeleting(null);
    }
  };

  const filtered = useMemo(() => {
    if (!query.trim()) return products;
    const q = query.toLowerCase();
    return products.filter(
      (p) =>
        p.title?.toLowerCase().includes(q) ||
        p.category?.name?.toLowerCase().includes(q) ||
        String(p.price)?.toLowerCase().includes(q)
    );
  }, [products, query]);

  return (
    <div className="admin-products-page">
      <div className="app-header">
        <h2>All Listed Products</h2>
        <div className="header-actions">
          <input
            type="text"
            placeholder="Search by title, category or price…"
            className="search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="refresh-btn" onClick={fetchProducts} disabled={loading}>
            {loading ? 'Refreshing…' : 'Refresh'}
          </button>
        </div>
      </div>

      {message && <p className="alert success">{message}</p>}
      {error && <p className="alert error">{error}</p>}

      {loading ? (
        <div className="loader">Loading products…</div>
      ) : (
        <div className="product-table card">
          <table>
            <thead>
              <tr>
                <th className="sticky">Title</th>
                <th>Price</th>
                <th>Condition</th>
                <th>Category</th>
                <th>Status</th>
                <th className="right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="6" className="empty-cell">
                    No products found.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p._id}>
                    <td>
                      <div className="title-cell">
                        {p.images?.[0] && (
                          <img
                            src={
                              /^https?:\/\//.test(p.images[0])
                                ? p.images[0]
                                : `${API_BASE}${p.images[0]}`
                            }
                            alt={p.title}
                          />
                        )}
                        <div className="title-meta">
                          <span className="title">{p.title}</span>
                          {p.seller?.fullName && (
                            <span className="sub">Seller: {p.seller.fullName}</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>Rs. {Number(p.price)?.toLocaleString?.() ?? p.price}</td>
                    <td className="cap">{p.condition || '—'}</td>
                    <td>{p.category?.name || 'N/A'}</td>
                    <td>
                      <span className={`badge ${p.isSold ? 'sold' : 'available'}`}>
                        {p.isSold ? 'Sold' : 'Available'}
                      </span>
                    </td>
                    <td className="right">
                      <button
                        className="delete-btn"
                        onClick={() => handleDelete(p._id)}
                        disabled={deleting === p._id}
                        title="Delete product"
                      >
                        {deleting === p._id ? 'Deleting…' : 'Delete'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminProductsPage;
