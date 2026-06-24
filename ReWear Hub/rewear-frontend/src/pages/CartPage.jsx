import React, { useEffect, useState, useCallback } from 'react';
import '../styles/CartPage.css';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

const CartPage = () => {
  const { auth } = useAuth();
  const token = auth?.token;
  const navigate = useNavigate();

  const [cartItems, setCartItems] = useState([]);
  const [cartTotal, setCartTotal] = useState(0);

  const fetchCart = useCallback(async () => {
    if (!token) return;

    try {
      const { data } = await axios.get('http://localhost:8080/api/v1/cart', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const items = data.cart?.items || [];
      setCartItems(items);

      const total = items.reduce((sum, item) => sum + (item.product?.price || 0), 0);
      setCartTotal(total);

      console.log("✅ Cart Items:", items);
    } catch (err) {
      console.error('❌ Failed to fetch cart:', err.response?.data || err.message);
      setCartItems([]);
      setCartTotal(0);
    }
  }, [token]);

  const removeFromCart = async (productId) => {
    if (!token || !productId) return;

    try {
      await axios.post(
        'http://localhost:8080/api/v1/cart/remove',
        { productId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      fetchCart();
    } catch (err) {
      console.error('❌ Error removing from cart:', err.response?.data || err.message);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  return (
    <div className="cart-page">
      <h2 className="cart-title">
        <span className="emoji-cart">🛒</span> Your Cart
      </h2>

      {cartItems.length === 0 ? (
        <div className="empty-cart">
          <p>Your cart is empty.</p>
          <Link to="/products" className="go-shop-btn">
            Go Shopping
          </Link>
        </div>
      ) : (
        <>
          <div className="cart-items">
            {cartItems.map(({ product, _id }) => {
              const productId = product?._id;

              return (
                <div className="cart-item" key={_id}>
                  <img
                    src={
                      product?.photos?.[0]
                        ? `http://localhost:8080${product.photos[0]}`
                        : '/placeholder.jpg'
                    }
                    alt={product?.title || 'Product'}
                    className="cart-img"
                  />
                  <div className="cart-info">
                    <h3>{product?.title}</h3>
                    <p><strong>Description:</strong> {product?.description}</p>
                    <p><strong>Condition:</strong> {product?.condition}</p>
                    <p><strong>Size:</strong> {product?.size}</p>
                    <p><strong>Material:</strong> {product?.material}</p>
                    <span className="cart-price"><strong>Price:</strong> Rs. {product?.price}</span>
                    <button
                      className="remove-btn"
                      onClick={() => productId && removeFromCart(productId)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="cart-summary">
            <h3 className="cart-total-text">Total: Rs. {cartTotal}</h3>
            <button
              className="checkout-btn"
              onClick={() => navigate('/checkout')}
            >
              Proceed to Checkout
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default CartPage;
