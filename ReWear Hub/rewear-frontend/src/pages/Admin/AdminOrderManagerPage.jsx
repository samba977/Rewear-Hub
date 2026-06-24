// src/pages/Admin/AdminOrderManagerPage.jsx
import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import '../../styles/AdminOrderManagerPage.css';
import { useAuth } from '../../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

const API_BASE =
  (import.meta && import.meta.env && import.meta.env.VITE_API_BASE) ||
  process.env.REACT_APP_API_BASE ||
  'http://localhost:8080';

const toMediaUrl = (p) => {
  if (!p) return '/images/product-placeholder.png';
  if (p.startsWith('http://') || p.startsWith('https://')) return p;
  const clean = p.replace(/^\/+/, '');
  return `${API_BASE}/${clean}`;
};

const AdminOrderManagerPage = () => {
  const { auth } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [rowLoading, setRowLoading] = useState(null);
  const [query, setQuery] = useState('');
  const [payment, setPayment] = useState('all');
  const [dateSort, setDateSort] = useState('desc');

  const fetchCompleted = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${API_BASE}/api/v1/orders/admin/completed`, {
        headers: { Authorization: `Bearer ${auth?.token}` },
      });
      setOrders(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (auth?.user?.role !== 'admin') {
      navigate('/');
      return;
    }
    fetchCompleted();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth, navigate]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = orders.filter((o) => {
      const inQuery =
        !q ||
        (o?.product?.title || '').toLowerCase().includes(q) ||
        (o?.buyer?.fullName || '').toLowerCase().includes(q) ||
        (o?._id || '').toLowerCase().includes(q);
      const payOk = payment === 'all' ? true : (o?.paymentStatus || '').toLowerCase() === payment;
      return inQuery && payOk;
    });
    list.sort((a, b) => {
      const ta = new Date(a.updatedAt || a.createdAt).getTime();
      const tb = new Date(b.updatedAt || b.createdAt).getTime();
      return dateSort === 'asc' ? ta - tb : tb - ta;
    });
    return list;
  }, [orders, query, payment, dateSort]);

  const totalRevenue = useMemo(
    () => filtered.reduce((sum, o) => sum + (Number(o.amount) || 0), 0),
    [filtered]
  );

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this order permanently?')) return;
    try {
      setRowLoading(id);
      await axios.delete(`${API_BASE}/api/v1/orders/admin/${id}`, {
        headers: { Authorization: `Bearer ${auth?.token}` },
      });
      setOrders((prev) => prev.filter((o) => o._id !== id));
    } catch (e) {
      console.error(e);
      alert('Failed to delete order');
    } finally {
      setRowLoading(null);
    }
  };

  return (
    <div className="admin-orders-container">
      <div className="admin-orders-header">
        <h1>Completed Orders (Admin)</h1>
        <div className="toolbar">
          <input
            className="search-input"
            placeholder="Search by product, buyer, or order id…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select
            className="select"
            value={payment}
            onChange={(e) => setPayment(e.target.value)}
            aria-label="Filter by payment"
          >
            <option value="all">All payments</option>
            <option value="paid">Paid</option>
            <option value="cod">COD</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>
          <select
            className="select"
            value={dateSort}
            onChange={(e) => setDateSort(e.target.value)}
            aria-label="Sort by date"
          >
            <option value="desc">Newest first</option>
            <option value="asc">Oldest first</option>
          </select>
          <button className="refresh-btn" onClick={fetchCompleted} disabled={loading}>
            {loading ? 'Refreshing…' : 'Refresh'}
          </button>
        </div>
      </div>

      <div className="stats">
        <div className="stat">
          <div className="stat-label">Total Completed</div>
          <div className="stat-value">{filtered.length}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Total Revenue (Rs)</div>
          <div className="stat-value">Rs. {totalRevenue.toLocaleString()}</div>
        </div>
        <div className="stat">
          <div className="stat-label">COD</div>
          <div className="stat-value">
            {filtered.filter((o) => (o.paymentStatus || '').toLowerCase() === 'cod').length}
          </div>
        </div>
        <div className="stat">
          <div className="stat-label">Paid</div>
          <div className="stat-value">
            {filtered.filter((o) => (o.paymentStatus || '').toLowerCase() === 'paid').length}
          </div>
        </div>
      </div>

      <div className="table-wrap">
        <table className="orders-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Product</th>
              <th>Buyer</th>
              <th>Seller</th>
              <th>Amount</th>
              <th>Payment</th>
              <th>Completed On</th>
              <th>Chat</th>
              <th className="actions-col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((o) => {
              const p = o.product || {};
              const firstPhoto =
                (Array.isArray(p.photos) && p.photos[0]) ||
                (Array.isArray(p.images) && p.images[0]) ||
                '';
              const when = new Date(o.updatedAt || o.createdAt);
              return (
                <tr key={o._id}>
                  <td>
                    <div className="order-id">
                      <span>#{o._id?.slice(-8)}</span>
                    </div>
                  </td>
                  <td>
                    <div className="product-cell">
                      <img
                        src={toMediaUrl(firstPhoto)}
                        alt={p.title || 'Product'}
                        className="thumb"
                        onError={(e) => (e.currentTarget.src = '/images/product-placeholder.png')}
                      />
                      <div className="product-meta">
                        <div className="p-title">{p.title || '—'}</div>
                        {p._id && (
                          <Link to={`/product/${p._id}`} className="view-link">
                            View
                          </Link>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="user-meta">
                      <div className="name">{o.buyer?.fullName || '—'}</div>
                      <div className="email">{o.buyer?.email || ''}</div>
                    </div>
                  </td>
                  <td>
                    <div className="user-meta">
                      <div className="name">{o.seller?.fullName || '—'}</div>
                      <div className="email">{o.seller?.email || ''}</div>
                    </div>
                  </td>
                  <td>Rs. {Number(o.amount || 0).toLocaleString()}</td>
                  <td>
                    <span className={`pill pill-${(o.paymentStatus || 'pending').toLowerCase()}`}>
                      {o.paymentStatus || '—'}
                    </span>
                  </td>
                  <td>
                    <time dateTime={when.toISOString()}>
                      {when.toLocaleDateString()} {when.toLocaleTimeString()}
                    </time>
                  </td>
                  <td>
                    {o.buyer?._id && p?._id ? (
                      <Link to={`/chat?to=${o.buyer._id}&product=${p._id}`} className="chat-btn">
                        Chat
                      </Link>
                    ) : (
                      <span className="muted">—</span>
                    )}
                  </td>
                  <td className="row-actions">
                    <button
                      className="delete-btn"
                      onClick={() => handleDelete(o._id)}
                      disabled={rowLoading === o._id}
                      aria-label={`Delete order ${o._id}`}
                    >
                      {rowLoading === o._id ? 'Deleting…' : 'Delete'}
                    </button>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && !loading && (
              <tr>
                <td colSpan="9" className="empty-cell">
                  No completed orders found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminOrderManagerPage;
