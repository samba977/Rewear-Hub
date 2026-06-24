// rewear-frontend/src/pages/EsewaPaymentPage.jsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';
import '../styles/EsewaPaymentPage.css';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const EsewaPaymentPage = () => {
  const { auth } = useAuth();
  const { cart } = useCart();
  const location = useLocation();
  const navigate = useNavigate();
  const formRef = useRef(null);

  // Amount source priority: location.state.amount -> cart subtotal
  const subtotal = useMemo(() => {
    if (!cart?.items?.length) return 0;
    return cart.items.reduce((sum, it) => sum + (Number(it.price) || 0) * (Number(it.qty || 1)), 0);
  }, [cart]);

  const amountFromState = location?.state?.amount;
  const amount = Number(amountFromState ?? subtotal).toFixed(2);

  const [ui, setUi] = useState({
    loading: true,
    error: '',
    redirecting: false,
  });

  const [formUrl, setFormUrl] = useState('');
  const [fields, setFields] = useState(null);

  useEffect(() => {
    const init = async () => {
      try {
        if (!auth?.token) {
          navigate('/login');
          return;
        }
        if (!amount || Number(amount) <= 0) {
          setUi({ loading: false, error: 'Your cart is empty.', redirecting: false });
          return;
        }

        const res = await axios.post(
          'http://localhost:8080/api/v1/payment/init',
          {
            amount: Number(amount),
            // optionally, pass productId(s) or cart reference for your server to record
            items: cart?.items?.map((it) => ({
              productId: it._id || it.product?._id,
              qty: it.qty || 1,
              price: it.price,
              title: it.title || it.product?.title,
            })) || [],
          },
          {
            headers: { Authorization: `Bearer ${auth.token}` },
          }
        );

        setFormUrl(res.data?.formUrl);
        setFields(res.data?.fields);
        setUi({ loading: false, error: '', redirecting: false });

        // Auto-redirect like Daraz
        setTimeout(() => {
          if (formRef.current) {
            setUi((u) => ({ ...u, redirecting: true }));
            formRef.current.submit();
          }
        }, 1500);
      } catch (err) {
        const msg =
          err?.response?.data?.message ||
          err?.message ||
          'Unable to initialize eSewa payment';
        setUi({ loading: false, error: msg, redirecting: false });
      }
    };
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleManualPay = () => {
    if (formRef.current) {
      setUi((u) => ({ ...u, redirecting: true }));
      formRef.current.submit();
    }
  };

  return (
    <div className="esewa-pay-page">
      <div className="esewa-card">
        <div className="esewa-head">
          <div className="brand">
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/6/6b/ESewa_logo.png"
              alt="eSewa"
            />
            <span>Secure Checkout</span>
          </div>
          <div className="order-amount">
            NPR <strong>{amount}</strong>
          </div>
        </div>

        <div className="steps">
          <div className="step active">1. Review</div>
          <div className={`step ${fields ? 'active' : ''}`}>2. eSewa</div>
          <div className="step">3. Complete</div>
        </div>

        {ui.loading ? (
          <div className="state info">Preparing your eSewa payment…</div>
        ) : ui.error ? (
          <div className="state error">{ui.error}</div>
        ) : (
          <>
            <div className="summary">
              <div className="summary-left">
                <h3>Payment Method</h3>
                <div className="method-tile">
                  <div className="m-left">
                    <img
                      src="https://seeklogo.com/images/E/esewa-logo-087E3C6B20-seeklogo.com.png"
                      alt="eSewa"
                    />
                    <div>
                      <div className="m-title">Pay with eSewa</div>
                      <div className="m-sub">Instant confirmation • No extra fee</div>
                    </div>
                  </div>
                  <div className="m-right">
                    <span className="badge">Recommended</span>
                  </div>
                </div>

                <div className="secure-note">
                  You’ll be redirected to eSewa to securely complete the payment.
                </div>
              </div>

              <div className="summary-right">
                <h3>Order Summary</h3>
                <div className="row">
                  <span>Items Subtotal</span>
                  <span>NPR {amount}</span>
                </div>
                <div className="row">
                  <span>Delivery</span>
                  <span>Free</span>
                </div>
                <div className="row total">
                  <span>Total</span>
                  <span>NPR {amount}</span>
                </div>
                <button
                  className="pay-btn"
                  disabled={!fields || ui.redirecting}
                  onClick={handleManualPay}
                >
                  {ui.redirecting ? 'Redirecting to eSewa…' : 'Pay Now with eSewa'}
                </button>
                <div className="helper">
                  Not redirected automatically? Click “Pay Now with eSewa”.
                </div>
              </div>
            </div>

            {formUrl && fields && (
              <form
                ref={formRef}
                action={formUrl}
                method="POST"
                className="hidden-form"
              >
                {Object.entries(fields).map(([key, val]) => (
                  <input key={key} type="hidden" name={key} value={val} readOnly />
                ))}
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default EsewaPaymentPage;
