// src/pages/AboutPage.jsx

import React from 'react';
import '../styles/InfoPages.css';

const AboutPage = () => {
  return (
    <div className="info-page">
      <div className="info-box">
        <h2>About Us</h2>
        <p>
          ReWear Hub is a student-driven initiative that aims to make fashion accessible,
          affordable, and sustainable. We connect buyers and sellers of pre-loved clothing
          to promote eco-conscious living while giving garments a second life.
        </p>
        <p>
          <strong>Mission:</strong> To revolutionize the way people shop for clothes by
          promoting reuse, affordability, and environmental awareness.
        </p>
        <p>
          <strong>Vision:</strong> A world where fashion doesn't cost the planet — one resale at a time.
        </p>
      </div>
    </div>
  );
};

export default AboutPage;
