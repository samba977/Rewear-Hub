// src/pages/RegisterPage.jsx
import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import '../styles/AuthPage.css';        // reuse your existing auth styles
import '../styles/RegisterPage.css';    // small add-ons for OTP actions

// CRA/Webpack env: set REACT_APP_API_BASE=http://localhost:8080  (no trailing slash)
const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:8080';

const allowedDomains = [
  'gmail.com',
  'yahoo.com',
  'hotmail.com',
  'outlook.com',
  'icloud.com',
  'protonmail.com',
];

const RegisterPage = () => {
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1=form, 2=otp
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
  });

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [msgType, setMsgType] = useState(''); // success | error
  const [loading, setLoading] = useState(false);

  const [regToken, setRegToken] = useState('');
  const [otp, setOtp] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    let t;
    if (resendCooldown > 0) t = setTimeout(() => setResendCooldown(s => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  const validate = (values) => {
    const e = {};
    if (!values.fullName || values.fullName.trim().length < 3) {
      e.fullName = 'Full name must be at least 3 characters';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(values.email)) {
      e.email = 'Invalid email format';
    } else {
      const domain = values.email.split('@')[1];
      if (!allowedDomains.includes(domain)) {
        e.email = 'Email domain not allowed';
      }
    }

    if (!/^(97|98)\d{8}$/.test(values.phone)) {
      e.phone = 'Invalid Nepali phone number';
    }

    if (!values.password || values.password.length < 6) {
      e.password = 'Password must be at least 6 characters';
    }
    return e;
  };

  const canSubmitStep1 = useMemo(() => Object.keys(validate(form)).length === 0, [form]);

  const handleChange = (e) => {
    setForm((s) => ({ ...s, [e.target.name]: e.target.value }));
    setErrors((s) => ({ ...s, [e.target.name]: '' }));
    setMessage('');
  };

  const handleInitiate = async (e) => {
    e.preventDefault();
    const v = validate(form);
    setErrors(v);
    if (Object.keys(v).length) return;

    try {
      setLoading(true);
      setMessage('');
      const { data } = await axios.post(`${API_BASE}/api/v1/auth/register/initiate`, form);
      setRegToken(data?.regToken || data?.registrationToken || '');
      setMsgType('success');
      setMessage(data?.message || 'OTP sent to your email');
      setStep(2);
      setResendCooldown(30);
    } catch (err) {
      setMsgType('error');
      setMessage(err?.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!otp || otp.length < 4) {
      setMsgType('error');
      setMessage('Enter the 6-digit OTP sent to your email');
      return;
    }
    try {
      setLoading(true);
      setMessage('');
      await axios.post(`${API_BASE}/api/v1/auth/register/verify`, { otp, regToken });
      setMsgType('success');
      setMessage('Registration successful! Redirecting…');
      setTimeout(() => navigate('/login'), 800);
    } catch (err) {
      setMsgType('error');
      setMessage(err?.response?.data?.message || 'OTP verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    try {
      setLoading(true);
      setMessage('');
      const { data } = await axios.post(`${API_BASE}/api/v1/auth/otp/resend`, { regToken });
      setMsgType('success');
      setMessage(data?.message || 'OTP resent');
      setResendCooldown(30);
    } catch (err) {
      setMsgType('error');
      setMessage(err?.response?.data?.message || 'Could not resend OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <form
        className="auth-form slide-in"
        onSubmit={step === 1 ? handleInitiate : handleVerify}
      >
        <h2>{step === 1 ? 'Create Account' : 'Verify Email'}</h2>

        {!!message && (
          <p className={`auth-message ${msgType === 'success' ? 'success' : 'error'}`}>
            {message}
          </p>
        )}

        {step === 1 ? (
          <>
            <input
              type="text"
              name="fullName"
              placeholder="Full Name"
              value={form.fullName}
              onChange={handleChange}
            />
            {errors.fullName && <p className="auth-error">{errors.fullName}</p>}

            <input
              type="email"
              name="email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange}
            />
            {errors.email && <p className="auth-error">{errors.email}</p>}

            <input
              type="text"
              name="phone"
              placeholder="Phone Number"
              value={form.phone}
              onChange={handleChange}
            />
            {errors.phone && <p className="auth-error">{errors.phone}</p>}

            <input
              type="password"
              name="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
            />
            {errors.password && <p className="auth-error">{errors.password}</p>}

            <button type="submit" disabled={loading || !canSubmitStep1}>
              {loading ? 'Sending OTP…' : 'Continue'}
            </button>

            <p onClick={() => navigate('/login')} className="auth-link">
              Already have an account? Login
            </p>
          </>
        ) : (
          <>
            <input
              type="text"
              inputMode="numeric"
              maxLength="6"
              name="otp"
              placeholder="Enter 6-digit OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
            />

            <button type="submit" disabled={loading || otp.length < 4}>
              {loading ? 'Verifying…' : 'Verify & Create Account'}
            </button>

            <button
              type="button"
              className="link-btn"
              onClick={handleResend}
              disabled={loading || resendCooldown > 0}
            >
              {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend OTP'}
            </button>

            <p onClick={() => setStep(1)} className="auth-link">
              ← Edit details
            </p>
          </>
        )}
      </form>
    </div>
  );
};

export default RegisterPage;
