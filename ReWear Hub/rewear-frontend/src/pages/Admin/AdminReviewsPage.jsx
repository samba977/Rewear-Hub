import React, { useEffect, useState } from 'react';
import axios from 'axios';
import '../../styles/AdminReviewsPage.css';

const AdminReviewsPage = () => {
  const [reviews, setReviews] = useState([]);
  const [message, setMessage] = useState('');
  const token = JSON.parse(localStorage.getItem('auth'))?.token;

  const deleteReview = async (id) => {
    if (!window.confirm('Are you sure you want to delete this review?')) return;

    try {
      await axios.delete(`http://localhost:8080/api/v1/admin/reviews/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessage('✅ Review deleted successfully');
      setReviews((prev) => prev.filter((r) => r._id !== id));
    } catch (err) {
      console.error('Failed to delete review:', err);
      setMessage('❌ Failed to delete review');
    }
  };

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const { data } = await axios.get('http://localhost:8080/api/v1/admin/reviews', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setReviews(data);
      } catch (err) {
        console.error('Failed to fetch reviews:', err);
      }
    };

    if (token) fetchReviews();
  }, [token]);

  return (
    <div className="admin-reviews-page">
      <h2>All Seller Reviews</h2>
      {message && <p className="admin-review-message">{message}</p>}
      <div className="review-table">
        <table>
          <thead>
            <tr>
              <th>Reviewer</th>
              <th>Seller</th>
              <th>Rating</th>
              <th>Comment</th>
              <th>Date</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {reviews.map((r) => (
              <tr key={r._id}>
                <td>{r.reviewer?.fullName || 'N/A'}</td>
                <td>{r.seller?.fullName || 'N/A'}</td>
                <td>{r.rating} ⭐</td>
                <td>{r.comment || '—'}</td>
                <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                <td>
                  <button className="delete-review-btn" onClick={() => deleteReview(r._id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {reviews.length === 0 && (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '20px', color: '#666' }}>
                  No reviews found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminReviewsPage;
