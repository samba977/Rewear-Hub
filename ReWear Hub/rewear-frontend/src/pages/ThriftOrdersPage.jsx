// src/pages/ThriftOrdersPage.jsx
import React, { useEffect, useState, useMemo } from 'react';
import axios from 'axios';
import '../styles/ThriftOrdersPage.css';
import { useAuth } from '../context/AuthContext';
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

const ThriftOrdersPage = () => {
  const { auth } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loadingId, setLoadingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const navigate = useNavigate();

  const fetchSellerOrders = async () => {
    const { data } = await axios.get(`${API_BASE}/api/v1/orders/seller`, {
      headers: { Authorization: `Bearer ${auth?.token}` },
    });
    const visibleOrders = data.filter(
      (o) => ['paid', 'pending', 'cod'].includes(o.paymentStatus) // keep your earlier visibility
    );
    setOrders(visibleOrders);
  };

  useEffect(() => {
    if (auth?.user?.isSeller && auth?.user?.sellerVerified) {
      fetchSellerOrders().catch(() => {});
    } else {
      navigate('/');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth, navigate]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this order?')) return;
    try {
      setLoadingId(id);
      await axios.delete(`${API_BASE}/api/v1/orders/${id}`, {
        headers: { Authorization: `Bearer ${auth?.token}` },
      });
      setOrders((prev) => prev.filter((o) => o._id !== id));
    } catch {
      alert('Failed to delete order');
    } finally {
      setLoadingId(null);
    }
  };

  const handleDone = async (id) => {
    try {
      setLoadingId(id);
      const { data } = await axios.put(
        `${API_BASE}/api/v1/orders/${id}/done`,
        {},
        { headers: { Authorization: `Bearer ${auth?.token}` } }
      );
      const updated = data?.order;
      setOrders((prev) =>
        prev.map((o) => (o._id === id ? { ...o, deliveryStatus: updated?.deliveryStatus || 'delivered' } : o))
      );
    } catch {
      alert('Failed to mark as done');
    } finally {
      setLoadingId(null);
    }
  };

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      const matchesQuery =
        !query ||
        (o?.product?.title || '').toLowerCase().includes(query.toLowerCase()) ||
        (o?.buyer?.fullName || '').toLowerCase().includes(query.toLowerCase());
      const matchesStatus =
        statusFilter === 'all' ? true : (o?.deliveryStatus || '').toLowerCase() === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [orders, query, statusFilter]);

  return (
    <div className="thrift-orders-container">
      <div className="thrift-orders-header">
        <h1>Thrift Orders</h1>
        <div className="tools">
          <input
            type="text"
            placeholder="Search by product or buyer..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="search-input"
          />
          <select
            className="status-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <button
            className="refresh-btn"
            onClick={async () => {
              setLoading(true);
              try {
                await fetchSellerOrders();
              } finally {
                setLoading(false);
              }
            }}
            disabled={loading}
            aria-label="Refresh orders"
          >
            {loading ? 'Refreshing…' : 'Refresh'}
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="no-orders">No orders found.</p>
      ) : (
        <div className="orders-table-wrapper">
          <table className="orders-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Buyer</th>
                <th>Amount</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Chat</th>
                <th className="actions-col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((order) => {
                const product = order.product || {};
                const firstPhoto =
                  (Array.isArray(product.photos) && product.photos[0]) ||
                  (Array.isArray(product.images) && product.images[0]) ||
                  '';
                const delivered = (order.deliveryStatus || '').toLowerCase() === 'delivered';

                return (
                  <tr key={order._id} className={delivered ? 'row-delivered' : ''}>
                    <td>
                      <div className="product-info">
                        <img
                          src={toMediaUrl(firstPhoto)}
                          alt={product.title || 'Product'}
                          className="order-product-img"
                          onError={(e) => {
                            e.currentTarget.src = '/images/product-placeholder.png';
                          }}
                        />
                        <div className="product-meta">
                          <span className="title">{product.title || '—'}</span>
                          <span className="meta">#{order._id?.slice(-6)}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="buyer-meta">
                        <span className="buyer-name">{order.buyer?.fullName || '—'}</span>
                        <span className="buyer-email">{order.buyer?.email || ''}</span>
                      </div>
                    </td>
                    <td>Rs. {order.amount ?? '—'}</td>
                    <td>
                      <span className={`pill pill-${(order.paymentStatus || 'pending').toLowerCase()}`}>
                        {order.paymentStatus || '—'}
                      </span>
                    </td>
                    <td>
                      <span className={`pill pill-status-${(order.deliveryStatus || 'processing').toLowerCase()}`}>
                        {order.deliveryStatus || '—'}
                      </span>
                    </td>
                    <td>
                      <Link
                        to={`/chat?to=${order.buyer?._id}&product=${product?._id}`}
                        className="chat-btn"
                      >
                        Chat
                      </Link>
                    </td>
                    <td className="actions">
                      <button
                        className={`done-btn ${delivered ? 'done-btn-checked' : ''}`}
                        onClick={() => handleDone(order._id)}
                        disabled={loadingId === order._id || delivered}
                        title={delivered ? 'Completed' : 'Mark as Done'}
                        aria-label={`Mark order ${order._id} as done`}
                      >
                        {delivered ? '✔ Done' : '✓ Done'}
                      </button>
                      <button
                        className="delete-btn"
                        onClick={() => handleDelete(order._id)}
                        disabled={loadingId === order._id}
                        aria-label={`Delete order ${order._id}`}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className="legend">
            <span className="legend-item"><span className="pill pill-pending">pending</span> </span>
            <span className="legend-item"><span className="pill pill-cod">cod</span> </span>
            <span className="legend-item">
              <span className="pill pill-status-delivered">delivered</span> 
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default ThriftOrdersPage;
