// src/App.js

import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';

import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProductListPage from './pages/ProductListPage';
import ProductDetailPage from './pages/ProductDetailPage';
import AddProductPage from './pages/AddProductPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import UserDashboard from './pages/UserDashboard';

import AdminDashboard from './pages/Admin/AdminDashboard';
import AdminOrderManagerPage from './pages/Admin/AdminOrderManagerPage';
import AdminUsersPage from './pages/Admin/AdminUsersPage';
import AdminProductsPage from './pages/Admin/AdminProductsPage';
import AdminReviewsPage from './pages/Admin/AdminReviewsPage';
import AdminReportsPage from './pages/Admin/AdminReportsPage';

import OrdersPage from './pages/OrdersPage';
import ReviewPage from './pages/ReviewPage';
import SearchResultsPage from './pages/SearchResultsPage';
import ChatPage from './pages/ChatPage';
import StartSellingPage from './pages/StartSellingPage';
import ViewProfilePage from './pages/ViewProfilePage';
import ThriftOrdersPage from './pages/ThriftOrdersPage';

import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import TermsPage from './pages/TermsPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';

import EsewaPaymentPage from './pages/EsewaPaymentPage';

import './styles/main.css';
import bgPattern from './assets/BGR.jpg';

function App() {
  const { auth } = useAuth();
  const isLoggedIn = !!auth?.token;
  const isAdmin = auth?.user?.role === 'admin';
  const isSeller = auth?.user?.isSeller && auth?.user?.sellerVerified;

  return (
    <Router>
      <ScrollToTop />
      <div
        className="app-container"
        style={{
          background: `url(${bgPattern}) no-repeat center center fixed`,
          backgroundSize: 'cover',
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Navbar />
        <div className="content" style={{ flex: 1 }}>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/products" element={<ProductListPage />} />
            <Route path="/product/:id" element={<ProductDetailPage />} />
            <Route path="/user/:userId" element={<ViewProfilePage />} />

            {/* Info Pages */}
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />

            {/* Protected User Routes */}
            <Route path="/add-product" element={isLoggedIn ? <AddProductPage /> : <LoginPage />} />
            <Route path="/cart" element={isLoggedIn ? <CartPage /> : <LoginPage />} />
            <Route path="/checkout" element={isLoggedIn ? <CheckoutPage /> : <LoginPage />} />
            <Route path="/esewa-payment" element={isLoggedIn ? <EsewaPaymentPage /> : <LoginPage />} />
            <Route path="/dashboard" element={isLoggedIn ? <UserDashboard /> : <LoginPage />} />
            <Route path="/start-selling" element={isLoggedIn ? <StartSellingPage /> : <LoginPage />} />
            <Route path="/thrift-orders" element={isSeller ? <ThriftOrdersPage /> : <LoginPage />} />

            {/* Admin Routes */}
            <Route path="/admin/dashboard" element={isAdmin ? <AdminDashboard /> : <LoginPage />} />
            <Route path="/admin/orders" element={isAdmin ? <AdminOrderManagerPage /> : <LoginPage />} />
            <Route path="/admin/users" element={isAdmin ? <AdminUsersPage /> : <LoginPage />} />
            <Route path="/admin/products" element={isAdmin ? <AdminProductsPage /> : <LoginPage />} />
            <Route path="/admin/reviews" element={isAdmin ? <AdminReviewsPage /> : <LoginPage />} />
            <Route path="/admin/reports" element={isAdmin ? <AdminReportsPage /> : <LoginPage />} />

            {/* General Pages */}
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/reviews" element={<ReviewPage />} />
            <Route path="/search" element={<SearchResultsPage />} />
            <Route path="/chat" element={<ChatPage />} />
          </Routes>
        </div>
        <Footer />
      </div>
    </Router>
  );
}

export default App;
