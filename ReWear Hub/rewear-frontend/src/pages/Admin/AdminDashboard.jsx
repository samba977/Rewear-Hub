// src/pages/Admin/AdminDashboardPage.jsx

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import '../../styles/AdminDashboard.css';

const AdminDashboardPage = () => {
  const [stats, setStats] = useState({});
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const auth = JSON.parse(localStorage.getItem('auth'));
  const token = auth?.token;
  const user = auth?.user;

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    const fetchStats = async () => {
      if (!isAdmin || !token) {
        setError('Unauthorized access');
        return;
      }

      try {
        const { data } = await axios.get('http://localhost:8080/api/v1/admin/stats', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setStats(data);
      } catch (err) {
        console.error('Failed to fetch stats:', err);
        setError('Failed to load admin stats');
      }
    };

    fetchStats();
  }, [isAdmin, token]);

  if (!isAdmin) {
    return (
      <div className="admin-dashboard">
        <h1>Access Denied</h1>
        <p>You are not authorized to view this page.</p>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <h1>Admin Dashboard</h1>
      {error && <p className="error-msg">{error}</p>}

      <div className="admin-cards">
        <div className="admin-card" onClick={() => navigate('/admin/users')}>
          <h2>Total Users</h2>
          <p>{stats.totalUsers !== undefined ? stats.totalUsers : '...'}</p>
        </div>
        <div className="admin-card" onClick={() => navigate('/admin/products')}>
          <h2>Total Products</h2>
          <p>{stats.totalProducts !== undefined ? stats.totalProducts : '...'}</p>
        </div>
        <div className="admin-card" onClick={() => navigate('/admin/orders')}>
          <h2>Total Orders</h2>
          <p>{stats.totalOrders !== undefined ? stats.totalOrders : '...'}</p>
        </div>
        <div className="admin-card" onClick={() => navigate('/admin/reviews')}>
          <h2>Total Reviews</h2>
          <p>{stats.totalReviews !== undefined ? stats.totalReviews : '...'}</p>
        </div>
        <div className="admin-card" onClick={() => navigate('/admin/reports')}>
          <h2>Seller Reports</h2>
          <p>{stats.totalReports !== undefined ? stats.totalReports : '...'}</p>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
