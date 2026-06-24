import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import '../styles/ViewProfilePage.css';
import { useAuth } from '../context/AuthContext';

const ViewProfilePage = () => {
  const { userId } = useParams();
  const { auth } = useAuth();
  const [seller, setSeller] = useState(null);
  const [products, setProducts] = useState([]);
  const [showReport, setShowReport] = useState(false);
  const [reportText, setReportText] = useState('');
  const [reportMessage, setReportMessage] = useState('');
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(null);
  const [ratingMessage, setRatingMessage] = useState('');
  const [comment, setComment] = useState('');

  useEffect(() => {
    const fetchSeller = async () => {
      try {
        const res = await axios.get(`http://localhost:8080/api/v1/users/profile/${userId}`, {
          headers: {
            Authorization: `Bearer ${auth?.token}`,
          },
        });
        setSeller(res.data);
      } catch (err) {
        console.error('Error fetching seller info:', err);
      }
    };

    const fetchProducts = async () => {
      try {
        const res = await axios.get(`http://localhost:8080/api/v1/products/user/${userId}`);
        setProducts(res.data);
      } catch (err) {
        console.error('Error fetching products:', err);
      }
    };

    fetchSeller();
    fetchProducts();
  }, [userId, auth?.token]);

  const handleReportSubmit = async () => {
    if (!reportText.trim()) {
      setReportMessage('Please provide a reason.');
      return;
    }

    try {
      await axios.post(
        `http://localhost:8080/api/v1/users/${userId}/report`,
        { reason: reportText },
        {
          headers: {
            Authorization: `Bearer ${auth?.token}`,
          },
        }
      );
      setReportMessage('✅ Report submitted successfully.');
      setReportText('');
      setShowReport(false);
    } catch (err) {
      setReportMessage('❌ Failed to submit report.');
      console.error('Report error:', err);
    }
  };

  const submitRating = async () => {
    try {
      await axios.post(
        `http://localhost:8080/api/v1/reviews`,
        {
          seller: userId,
          rating,
          comment,
        },
        {
          headers: {
            Authorization: `Bearer ${auth?.token}`,
          },
        }
      );
      setRatingMessage('✅ Rating submitted successfully.');
      setComment('');
    } catch (error) {
      setRatingMessage('❌ Failed to submit rating.');
      console.error('Rating error:', error);
    }
  };

  if (!seller) {
    return <div className="view-profile-loading">Loading seller profile...</div>;
  }

  const avatarSrc = seller.avatar
    ? seller.avatar.startsWith('http')
      ? seller.avatar
      : `http://localhost:8080${seller.avatar}`
    : '/placeholder.jpg';

  return (
    <div className="view-profile-container">
      <div className="seller-profile-header">
        <img
          src={avatarSrc}
          alt="Seller Avatar"
          className="profile-avatar"
        />
        <div className="profile-info">
          <h2>{seller.fullName}</h2>
          <p><strong>Email:</strong> {seller.email}</p>
          <p><strong>Phone:</strong> {seller.phone}</p>
          {!auth?.user || auth?.user._id !== seller._id ? (
            <button onClick={() => setShowReport(true)} className="report-btn">
              🚩 Report Seller
            </button>
          ) : null}
          {reportMessage && <p className="report-msg">{reportMessage}</p>}
        </div>
      </div>

      {showReport && (
        <div className="report-box">
          <textarea
            value={reportText}
            onChange={(e) => setReportText(e.target.value)}
            placeholder="Enter reason for reporting this seller..."
          />
          <button onClick={handleReportSubmit} className="submit-report-btn">Submit Report</button>
          <button onClick={() => setShowReport(false)} className="cancel-report-btn">Cancel</button>
        </div>
      )}

      <h3 className="section-title">Products by {seller.fullName}</h3>
      <div className="seller-product-grid">
        {products.length > 0 ? (
          products.map((product) => (
            <div key={product._id} className="seller-product-card">
              <img
                src={
                  product.photos?.[0]
                    ? `http://localhost:8080${product.photos[0]}`
                    : '/placeholder.jpg'
                }
                alt={product.title}
              />
              <h4>{product.title}</h4>
              <p>Rs. {product.price}</p>
            </div>
          ))
        ) : (
          <p className="no-products-msg">No products posted yet.</p>
        )}
      </div>

      {!auth?.user || auth?.user._id !== seller._id ? (
        <div className="rate-seller-box">
          <h3>Rate this Seller</h3>
          <div className="stars">
            {[...Array(5)].map((_, i) => {
              const starValue = i + 1;
              return (
                <span
                  key={starValue}
                  className={`star ${starValue <= (hover || rating) ? 'filled' : ''}`}
                  onClick={() => setRating(starValue)}
                  onMouseEnter={() => setHover(starValue)}
                  onMouseLeave={() => setHover(null)}
                >
                  ★
                </span>
              );
            })}
          </div>

          <textarea
            placeholder="Optional comment about this seller..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="rating-comment-box"
          />

          <button className="submit-rating-btn" onClick={submitRating}>Submit Rating</button>
          {ratingMessage && <p className="rating-msg">{ratingMessage}</p>}
        </div>
      ) : null}
    </div>
  );
};

export default ViewProfilePage;
