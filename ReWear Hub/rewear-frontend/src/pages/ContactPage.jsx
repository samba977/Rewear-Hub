// src/pages/ContactPage.jsx

import React from 'react';
import '../styles/InfoPages.css';

const ContactPage = () => {
  return (
    <div className="info-page">
      <div className="info-box">
        <h2>Contact Us</h2>
        <p>Have a question, issue, or suggestion? Reach out to us anytime.</p>
        <ul>
          <li><strong>Email:</strong> support@rewearhub.com</li>
          <li><strong>Phone:</strong> +977-9810356360</li>
          <li><strong>Support Hours:</strong> Mon–Fri, 9 AM – 6 PM (NST)</li>
        </ul>
      </div>
    </div>
  );
};

export default ContactPage;
