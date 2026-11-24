import React from 'react';
import { Link } from 'react-router-dom';
import './PromoBanner.css';

// ============================================================================
// 🖼️ BANNER CONFIGURATION:
// Ap baad me picture ya product link change krna chahein to yahan se kr skte hain:
// ============================================================================
const BANNER_IMAGE_URL = '/images/wedding-formals-banner.jpg';
const FALLBACK_IMAGE_URL = '/images/promo-banner.jpg';
const DEFAULT_PRODUCT_ID = '6af4babc7726b08c072d06b4';

const PromoBanner = ({ featuredProduct }) => {
  const productId = featuredProduct?._id || DEFAULT_PRODUCT_ID;

  return (
    <Link
      to={`/product/${productId}`}
      className="promo-banner-template-section"
      title="View Details"
    >
      {/* Clean Full-Size Banner Image matching top video */}
      <img
        src={BANNER_IMAGE_URL}
        onError={(e) => {
          e.target.onerror = null;
          e.target.src = FALLBACK_IMAGE_URL;
        }}
        alt="Wedding Formals"
        className="promo-template-image"
      />

      {/* Vertical slider dots indicator matching reference template */}
      <div className="promo-template-dots">
        <span className="promo-template-dot active" />
        <span className="promo-template-dot" />
        <span className="promo-template-dot" />
        <span className="promo-template-dot" />
      </div>

      {/* Bottom Subtle Accent */}
      <div className="promo-template-bottom-line" />
    </Link>
  );
};

export default PromoBanner;
