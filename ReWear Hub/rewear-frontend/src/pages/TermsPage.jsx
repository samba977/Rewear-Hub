// src/pages/TermsPage.jsx

import React from 'react';
import '../styles/InfoPages.css';

const TermsPage = () => {
  return (
    <div className="info-page">
      <div className="info-box">
        <h2>Terms & Conditions</h2>
        <p>By using ReWear Hub, you agree to:</p>
        <ul>
          <li>Use the platform for lawful, respectful buying and selling of clothing.</li>
          <li>Provide accurate information when creating your profile and listings.</li>
          <li>Not engage in scams, harassment, or any prohibited activity.</li>
          <li>Understand that ReWear Hub is not responsible for direct transactions outside the platform.</li>
        </ul>
        <p>We kindly request customers to record the unboxing process when receiving their order.
If the delivered product is found to be damaged, defective, or incorrect, you must notify us within 24 hours of delivery.

Upon verification, return or refund procedures will be initiated and completed within 2 business days.</p>
        <p><strong>Note:</strong> ReWear Hub reserves the right to suspend or ban users who violate these terms.</p>
      </div>
    </div>
  );
};

export default TermsPage;
