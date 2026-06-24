// src/pages/PrivacyPolicyPage.jsx

import React from 'react';
import '../styles/InfoPages.css';

const PrivacyPolicyPage = () => {
  return (
    <div className="info-page">
      <div className="info-box">
        <h2>Privacy</h2>
        <p>We collect and store minimal personal information necessary to operate the platform:</p>
        <ul>
          <li>Name, email, and phone number</li>
          <li>Uploaded profile photos and product images</li>
          <li>Transaction and chat data</li>
        </ul>
        <p>
          We do not sell or share your personal information with third parties.
          All data is securely stored and used solely to improve your experience on ReWear Hub.
        </p>
        <p><strong>You have the right to:</strong></p>
        <ul>
          <li>Access or update your data</li>
          <li>Request deletion of your account</li>
          <li>Contact us for any privacy-related questions</li>
        </ul>
      </div>
    </div>
  );
};

export default PrivacyPolicyPage;
