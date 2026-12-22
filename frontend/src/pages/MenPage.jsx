import React from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import './MenPage.css';

const MenPage = () => {
  return (
    <div>
      {/* Page Header with Men's Editorial Image */}
      <div className="collection-header" style={{ borderRadius: 0, marginBottom: 0 }}>
        <div className="collection-header-bg" />
        <div
          className="collection-header-overlay"
          style={{
            backgroundImage: 'url(/images/hero-slide-3.jpg)',
            backgroundSize: 'cover',
            backgroundPosition: 'center 20%',
            opacity: 0.42,
          }}
        />
        <div className="collection-header-content">
          <div className="label">MEN&apos;S COLLECTION</div>
          <h1>Men&apos;s Fashion</h1>
          <p>Crafted tailoring and classic eastern silhouettes — arriving soon.</p>
        </div>
        <div
          style={{
            position: 'absolute',
            right: 60,
            bottom: 28,
            textAlign: 'right',
            fontFamily: 'Cormorant Garamond, serif',
            fontStyle: 'italic',
            fontSize: 'clamp(1.4rem, 2.8vw, 2.3rem)',
            color: 'rgba(255,255,255,0.68)',
            lineHeight: 1.25,
            whiteSpace: 'pre-line',
            zIndex: 2,
          }}
        >
          {'Style\nConfidence\nComing Soon'}
        </div>
      </div>

      {/* Simple Compact Coming Soon Card */}
      <section className="men-coming-section">
        <div className="men-simple-card">
          <div className="men-simple-media">
            <img
              src="/images/hero-slide-3.jpg"
              alt="Ronaq-e-Paikar Menswear"
              className="men-simple-img"
            />
            <div className="men-simple-scrim" />
            <span className="men-simple-badge">✦ Menswear Atelier ✦</span>
          </div>

          <div className="men-simple-body">
            <h2 className="men-simple-title">
              Coming <em>Soon!</em>
            </h2>
            <p className="men-simple-desc">
              Our Men&apos;s Collection is arriving soon. Stay tuned for timeless kurtas and tailored waistcoats.
            </p>
            <Link to="/women" className="btn btn-primary men-simple-btn">
              <span>Explore Women&apos;s Collection</span>
              <FiArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default MenPage;
