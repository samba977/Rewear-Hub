// src/pages/ProductDetailPage.jsx
import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/ProductDetailPage.css';
import { useAuth } from '../context/AuthContext';

const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:8080';

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { auth } = useAuth();
  const token = auth?.token;

  const [product, setProduct] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await axios.get(`${API_BASE}/api/v1/products/${id}`);
        setProduct(res.data?.product || res.data);
      } catch (err) {
        console.error('Failed to fetch product:', err);
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = async () => {
    if (!token) {
      setMessage('⚠️ Please log in to add to cart');
      setTimeout(() => navigate('/login'), 1500);
      return;
    }
    try {
      await axios.post(
        `${API_BASE}/api/v1/cart/add`,
        { productId: product._id },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage('✅ Added to cart');
    } catch (err) {
      console.error('Add to cart error:', err);
      setMessage('❌ Failed to add to cart');
    }
  };

  const handleChat = () => {
    if (!auth?.user || !auth.token) {
      setMessage('⚠️ Please log in to start chat');
      setTimeout(() => navigate('/login'), 1500);
      return;
    }
    const sellerId = product?.postedBy?._id;
    if (!sellerId) {
      setMessage('⚠️ Seller information missing');
      return;
    }
    if (sellerId === auth.user._id) {
      setMessage('⚠️ You cannot chat with yourself');
      return;
    }
    navigate(`/chat?product=${product._id}&to=${sellerId}`);
  };

  if (!product) return <div className="loading">Loading product...</div>;

  const isOwner = product?.postedBy?._id === auth?.user?._id;

  const normalizeUrl = (p) => (String(p || '').startsWith('/') ? p : `/${p}`);

  return (
    <div className="product-detail-container">
      <div className="product-detail-card">
        <div className="product-images">
          <div className="seller-photo-box">
            <img
              className="seller-avatar"
              alt="Seller Avatar"
              src={
                product?.postedBy?.avatar
                  ? `${API_BASE}${normalizeUrl(product.postedBy.avatar)}`
                  : '/avatar-placeholder.png'
              }
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/avatar-placeholder.png';
              }}
            />
            {product?.postedBy?._id && (
              <Link to={`/user/${product.postedBy._id}`} className="view-profile-link">
                View Profile
              </Link>
            )}
          </div>

          {Array.isArray(product.photos) && product.photos.length > 0 ? (
            product.photos.map((photo, idx) => (
              <img
                key={`${product._id}-${idx}`}
                src={`${API_BASE}${normalizeUrl(photo)}`}
                alt={`${product.title}-${idx}`}
                className="detail-img"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/placeholder.jpg';
                }}
              />
            ))
          ) : (
            <img src="/placeholder.jpg" alt="placeholder" className="detail-img" />
          )}
        </div>

        <div className="product-detail-info">
          <h2 className="pd-title">{product.title}</h2>

          <div className="meta-line">
            <span className="price">Rs. {product.price}</span>
            <span className="dot">•</span>
            <span className="condition">{product.condition}</span>
          </div>

          <div className="specs">
            <div className="spec">
              <span className="spec-label">Category</span>
              <span className="spec-value badge">
                {typeof product.category === 'object'
                  ? product.category?.name
                  : product.category || '—'}
              </span>
            </div>
            <div className="spec">
              <span className="spec-label">Material</span>
              <span className="spec-value badge">{product.material || '—'}</span>
            </div>
            <div className="spec">
              <span className="spec-label">Size</span>
              <span className="spec-value badge">{product.size || '—'}</span>
            </div>
          </div>

          <p className="desc">{product.description}</p>

          {message && <p className="cart-message">{message}</p>}

          {auth?.user && !isOwner && (
            <div className="cta-row">
              <button onClick={handleAddToCart} className="add-to-cart-btn">
                Add to Cart
              </button>
              <button onClick={handleChat} className="chat-btn">
                💬 Chat with Seller
              </button>
            </div>
          )}

          <Link to="/products" className="back-btn">← Back to products</Link>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
