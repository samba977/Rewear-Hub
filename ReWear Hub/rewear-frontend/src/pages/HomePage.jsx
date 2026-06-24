// src/pages/HomePage.jsx

import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../styles/HomePage.css';
import heroImg from '../assets/Hero.png';

const HomePage = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Handle shake animation by adding/removing class
  const handleShake = (e) => {
    const el = e.currentTarget;
    el.classList.remove('shake');
    void el.offsetWidth; // force reflow
    el.classList.add('shake');
    setTimeout(() => el.classList.remove('shake'), 600); // remove after animation
  };

  return (
    <div className="home-container">
      <section className="hero-section">
        <div className="hero-content">
          <h1>Welcome to ReWear Hub</h1>
          <p>Your Affordable Clothing Buy & Sell Platform</p>
          <Link to="/products" className="shop-btn">Shop Now</Link>
        </div>
        <img
          src={heroImg}
          alt="Hero"
          className="hero-img"
        />
      </section>

      <section className="features-section">
        <h2>Why Choose ReWear Hub?</h2>
        <div className="features">
          <div className="feature-card" onClick={handleShake}>
            <h3>Affordable Fashion</h3>
            <p>Buy and sell gently used clothes at great prices.</p>
          </div>
          <div className="feature-card" onClick={handleShake}>
            <h3>Easy to Use</h3>
            <p>Simple UI and fast checkout process for everyone.</p>
          </div>
          <div className="feature-card" onClick={handleShake}>
            <h3>Eco-Friendly</h3>
            <p>Join the movement of sustainable fashion.</p>
          </div>
        </div>
      </section>

      <section className="browse-products-section">
        <h2>Browse Products</h2>
        <div className="product-preview">
          <img
            src="https://media.timeout.com/images/105890112/image.jpg"
            alt="Products"
          />
          <Link to="/products" className="browse-btn">Browse Now</Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
