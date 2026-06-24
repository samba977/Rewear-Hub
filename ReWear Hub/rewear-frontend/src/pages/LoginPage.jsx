import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/AuthPage.css';

const LoginPage = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuth();

  const [form, setForm] = useState({ email: '', password: '' });
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:8080/api/v1/auth/login', form);
      const { token, user } = res.data;

      // ✅ Store full user info and token in localStorage and context
      const authData = { token, user };
      localStorage.setItem('auth', JSON.stringify(authData));
      setAuth(authData);

      setMessage('Login successful');

      // ✅ Redirect based on role
      if (user.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/');
      }
    } catch (err) {
      setMessage(err.response?.data?.message || 'Invalid credentials');
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-form slide-in" onSubmit={handleLogin}>
        <h2>Welcome Back</h2>
        {message && <p className="auth-message">{message}</p>}

        <input
          type="email"
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
          required
        />

        <button type="submit">Login</button>

        <p onClick={() => navigate('/register')} className="auth-link">
          Don't have an account? Register
        </p>
      </form>
    </div>
  );
};

export default LoginPage;
