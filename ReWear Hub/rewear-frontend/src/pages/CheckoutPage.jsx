// src/pages/CheckoutPage.jsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import '../styles/CheckoutPage.css';
import { useAuth } from '../context/AuthContext';

const API = 'http://localhost:8080/api/v1';

const CheckoutPage = () => {
  const { auth } = useAuth();
  const token = auth?.token;

  const [cartItems, setCartItems] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [message, setMessage] = useState('');

  // eSewa state (single primary CTA on the right)
  const [formUrl, setFormUrl] = useState('');
  const [fields, setFields] = useState(null);
  const [payLoading, setPayLoading] = useState(false);
  const [payError, setPayError] = useState('');
  const [redirecting, setRedirecting] = useState(false);
  const formRef = useRef(null);

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const res = await axios.get(`${API}/cart`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const items = res.data.cart?.items || [];
        setCartItems(items);
      } catch {
        setCartItems([]);
      }
    };
    if (token) fetchCart();
  }, [token]);

  const totalAmount = useMemo(
    () => cartItems.reduce((sum, item) => sum + (Number(item?.product?.price) || 0), 0),
    [cartItems]
  );

  const itemsPayload = useMemo(
    () =>
      cartItems.map((it) => ({
        productId: it.product?._id,
        qty: 1,
        price: it.product?.price,
        title: it.product?.title,
      })),
    [cartItems]
  );

  const initEsewaAndSubmit = async () => {
    setPayError('');
    try {
      setPayLoading(true);
      const { data } = await axios.post(
        `${API}/payment/init`,
        {
          amount: Number(totalAmount).toFixed(2),
          items: itemsPayload,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setFormUrl(data?.formUrl);
      setFields(data?.fields);
      setTimeout(() => {
        if (formRef.current) {
          setRedirecting(true);
          formRef.current.submit();
        }
      }, 600);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        'Unable to initialize eSewa payment';
      setPayError(msg);
    } finally {
      setPayLoading(false);
    }
  };

  const handlePlaceOrder = async () => {
    setMessage('');
    if (paymentMethod === 'cod') {
      try {
        const res = await axios.post(
          `${API}/orders/cod`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setMessage(res.data.message || 'Order placed via Cash on Delivery.');
      } catch (err) {
        setMessage(err.response?.data?.message || 'COD checkout failed');
      }
      return;
    }
    if (!totalAmount || !itemsPayload.length) {
      setPayError('Your cart is empty.');
      return;
    }
    await initEsewaAndSubmit();
  };

  return (
    <div className="checkout-page">
      <h2 className="co-title">Checkout</h2>

      <div className="co-grid">
        <div className="co-left">
          <div className="co-card">
            <h3 className="co-subtitle">Items</h3>
            {cartItems.length === 0 ? (
              <p>Your cart is empty.</p>
            ) : (
              cartItems.map((item) => (
                <div key={item._id} className="co-item">
                  <div className="co-item-info">
                    <div className="co-item-title">{item.product?.title || 'Product removed'}</div>
                    <div className="co-item-price">Rs. {item.product?.price || 0}</div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="co-card">
            <h3 className="co-subtitle">Payment Method</h3>
            <div className="pay-methods">
              <label className={`pay-option ${paymentMethod === 'cod' ? 'active' : ''}`}>
                <input
                  type="radio"
                  value="cod"
                  checked={paymentMethod === 'cod'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <span className="pay-label">
                  <span className="pay-title">Cash on Delivery</span>
                  <span className="pay-sub">Pay when your order arrives</span>
                </span>
              </label>

              <label className={`pay-option ${paymentMethod === 'esewa' ? 'active' : ''}`}>
                <input
                  type="radio"
                  value="esewa"
                  checked={paymentMethod === 'esewa'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <span className="pay-label">
                  <span className="pay-title with-logo">
                    <img
                      src="https://seeklogo.com/images/E/esewa-logo-087E3C6B20-seeklogo.com.png"
                      alt="eSewa"
                    />
                    eSewa
                  </span>
                  <span className="pay-sub">Instant confirmation • No extra fee</span>
                </span>
              </label>
            </div>

            {paymentMethod === 'esewa' && (
              <div className="esewa-panel">
                {payError && <div className="state error">{payError}</div>}
                {redirecting && <div className="state info">Redirecting to eSewa…</div>}
                <div className="esewa-help">
                  You’ll be redirected to eSewa from the “Place Order & Pay with eSewa” button.
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="co-right">
          <div className="co-summary">
            <h3>Order Summary</h3>
            <div className="sum-row">
              <span>Subtotal</span>
              <span>Rs. {totalAmount}</span>
            </div>
            <div className="sum-row">
              <span>Delivery</span>
              <span>Free</span>
            </div>
            <div className="sum-row total">
              <span>Total</span>
              <span>Rs. {totalAmount}</span>
            </div>

            <button
              className="place-btn"
              onClick={handlePlaceOrder}
              disabled={payLoading || redirecting}
            >
              {paymentMethod === 'cod'
                ? 'Place Order (COD)'
                : redirecting
                ? 'Redirecting to eSewa…'
                : 'Place Order & Pay with eSewa'}
            </button>

            {message && <p className="checkout-message">{message}</p>}
          </div>
        </div>
      </div>

      {formUrl && fields && (
        <form ref={formRef} action={formUrl} method="POST" className="hidden-form">
          {Object.entries(fields).map(([key, val]) => (
            <input key={key} type="hidden" name={key} value={val} readOnly />
          ))}
        </form>
      )}
    </div>
  );
};

export default CheckoutPage;
