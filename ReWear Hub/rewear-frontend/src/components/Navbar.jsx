// src/components/Navbar.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import '../styles/NavBar.css';
import logo from '../assets/ReWearLogo.png';
import { useAuth } from '../context/AuthContext';
import { io } from 'socket.io-client';
import axios from 'axios';

// 🔗 Get base API and origin from env
const getApiOrigin = () => {
  const base = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
  try {
    const u = new URL(base);
    return `${u.protocol}//${u.hostname}${u.port ? `:${u.port}` : ''}`;
  } catch {
    return 'http://localhost:5000';
  }
};
const API_ORIGIN = getApiOrigin();
const API_BASE = (process.env.REACT_APP_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');
const socket = io(process.env.REACT_APP_SOCKET_URL || API_ORIGIN);

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [initials, setInitials] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const { auth, setAuth } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isLoggedIn = !!auth?.token && !!auth?.user;
  const isAdmin = auth?.user?.role === 'admin';
  const isSeller = Boolean(auth?.user?.isSeller) && Boolean(auth?.user?.sellerVerified);

  useEffect(() => {
    if (auth?.user?.fullName) {
      setInitials(auth.user.fullName.trim().charAt(0).toUpperCase());
    }
  }, [auth]);

  const toggleMenu = () => setIsOpen((v) => !v);

  const handleLogout = () => {
    localStorage.removeItem('auth');
    setAuth({ user: null, token: null });
    navigate('/login');
  };

  const fetchUnread = useCallback(async () => {
    if (!auth?.user?._id) return;
    try {
      const { data } = await axios.get(`${API_BASE}/v1/chat/${auth.user._id}`, {
        headers: { Authorization: `Bearer ${auth?.token}` },
      });

      const count = (data || []).filter(chat => {
        const last = chat.lastMessage;
        return last?.receiver === auth.user._id && !last?.read;
      }).length;

      setUnreadCount(count);
    } catch {
      // ignore silently
    }
  }, [auth]);

  useEffect(() => {
    if (!auth?.user?._id) return;
    fetchUnread();

    const onMsg = (msg) => {
      if (msg.receiver === auth.user._id) {
        setUnreadCount((n) => n + 1);
      }
    };

    socket.on('receiveMessage', onMsg);
    return () => socket.off('receiveMessage', onMsg);
  }, [auth, fetchUnread]);

  useEffect(() => {
    if (location.pathname === '/chat') setUnreadCount(0);
  }, [location]);

  useEffect(() => {
    setIsOpen(false);
    setShowDropdown(false);
  }, [location]);

  const avatarPath = auth?.user?.avatar || '';
  const avatarSrc = avatarPath.startsWith('http')
    ? avatarPath
    : avatarPath
    ? `${API_ORIGIN}${avatarPath.startsWith('/') ? '' : '/'}${avatarPath}`
    : '';

  return (
    <nav className="navbar alt-navbar">
      <div className="navbar-container">
        <Link to="/" className="logo">
          <img src={logo} alt="ReWear Hub Logo" />
          <span className="logo-text">ReWear Hub</span>
        </Link>

        <div className={`nav-links ${isOpen ? 'open' : ''}`}>
          <Link to="/">Home</Link>
          <Link to="/products">Products</Link>
          <Link to="/cart">Cart</Link>
          {isSeller && <Link to="/thrift-orders">Thrift Orders</Link>}
        </div>

        <div className="menu-icon" onClick={toggleMenu}>
          <div className="bar" /><div className="bar" /><div className="bar" />
        </div>

        <div className="user-section">
          {isLoggedIn ? (
            <div className="profile-wrapper" onClick={() => setShowDropdown((v) => !v)}>
              {avatarSrc ? (
                <img src={avatarSrc} alt="Avatar" className="profile-avatar" />
              ) : (
                <div className="profile-circle initials-circle">{initials || 'U'}</div>
              )}

              {showDropdown && (
                <div className="profile-dropdown">
                  <Link to="/chat">
                    Chat
                    {unreadCount > 0 && <span className="chat-badge">{unreadCount}</span>}
                  </Link>
                  <Link to="/start-selling">Start Selling</Link>
                  <Link to="/dashboard">User Dashboard</Link>
                  {isAdmin && <Link to="/admin/dashboard">Admin Dashboard</Link>}
                  <button onClick={handleLogout}>Logout</button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="login-btn">Login</Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
