import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/Footer.css';

const Footer = () => {
  return (
    <footer className="footer alt-footer">
      <div className="footer-container">
        <div className="footer-top">
          <div className="footer-logo">
            <h2>ReWear Hub</h2>
            <p>An Affordable Clothing Buy and Sell Platform</p>
          </div>
          <div className="footer-links">
            <Link to="/about">About</Link>
            <Link to="/contact">Contact</Link>
            <Link to="/privacy-policy">Privacy</Link>
            <Link to="/terms">Terms & Condition</Link>
            
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} ReWear Hub. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
