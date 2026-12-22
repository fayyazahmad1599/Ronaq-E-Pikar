import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToCart } from '../store/cartSlice';
import { getProductImage } from '../utils/imageHelper';
import toast from 'react-hot-toast';
import { FiEye, FiShoppingBag, FiX, FiArrowRight } from 'react-icons/fi';
import './HangingClothesline.css';

const HangingClothesline = ({ products = [] }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState('M');

  const scrollRef = useRef(null);
  const cableSvgRef = useRef(null);
  const isPointerDown = useRef(false);
  const isDragging = useRef(false);
  const startX = useRef(0);
  const initialScrollLeft = useRef(0);
  const totalMovedDistance = useRef(0);

  // Exact 100% attachment math: Every hanger hook tracks the cable's deep parabolic sag
  const updatePositions = useCallback(() => {
    if (!scrollRef.current || !cableSvgRef.current) return;
    const cableRect = cableSvgRef.current.getBoundingClientRect();
    const W = window.innerWidth;
    const items = scrollRef.current.querySelectorAll('.hanging-item-container');
    // SVG viewBox height is 240
    const scaleY = cableRect.height / 240;

    items.forEach((item) => {
      const itemRect = item.getBoundingClientRect();
      const hookX = itemRect.left + itemRect.width / 2;
      // Normalized position across viewport from 0 (left) to 1 (right)
      const t = Math.max(0, Math.min(1, hookX / W));
      // In SVG: M 0,25 Q 500,205 1000,25 => sag is (205 - 25) = 180
      const sagDelta = 180 * (4 * t * (1 - t)) * scaleY;
      item.style.setProperty('--sag-y', `${sagDelta.toFixed(1)}px`);
    });
  }, []);

  // Update positions on mount and on window resize
  useEffect(() => {
    updatePositions();
    const handleResize = () => updatePositions();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [products, updatePositions]);

  // Pointer Down: Start tracking drag vs click
  const handlePointerDown = (e) => {
    isPointerDown.current = true;
    isDragging.current = false;
    totalMovedDistance.current = 0;
    startX.current = e.clientX;
    initialScrollLeft.current = scrollRef.current ? scrollRef.current.scrollLeft : 0;
  };

  // Pointer Move: If user moves > 5px, smooth drag left/right
  const handlePointerMove = (e) => {
    if (!isPointerDown.current || !scrollRef.current) return;
    const deltaX = e.clientX - startX.current;
    totalMovedDistance.current = Math.abs(deltaX);

    if (totalMovedDistance.current > 5) {
      isDragging.current = true;
      scrollRef.current.classList.add('is-dragging');
      scrollRef.current.scrollLeft = initialScrollLeft.current - deltaX;
      updatePositions();
    }
  };

  // Pointer Up: Release drag
  const handlePointerUp = () => {
    isPointerDown.current = false;
    if (scrollRef.current) {
      scrollRef.current.classList.remove('is-dragging');
    }
    setTimeout(() => {
      isDragging.current = false;
    }, 50);
  };

  // Click on dress: only trigger if user didn't drag
  const handleDressClick = (product, e) => {
    if (isDragging.current || totalMovedDistance.current > 6) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    setSelectedProduct(product);
    setSelectedSize(product.sizes?.[0] || 'M');
  };

  // Horizontal wheel scroll support
  const handleWheel = (e) => {
    if (!scrollRef.current) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      scrollRef.current.scrollLeft += e.deltaX;
    } else {
      scrollRef.current.scrollLeft += e.deltaY * 0.9;
    }
    updatePositions();
  };

  // Close modal on ESC
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedProduct(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Add to cart from modal
  const handleModalAddToCart = () => {
    if (!selectedProduct) return;
    dispatch(addToCart({
      ...selectedProduct,
      qty: 1,
      size: selectedSize,
      color: selectedProduct.colors?.[0] || '',
    }));
    setSelectedProduct(null);
    window.dispatchEvent(new Event('open-cart'));
    toast.success(`${selectedProduct.name} added to cart!`, {
      style: { background: '#101929', color: '#ffffff', border: '1px solid #c9a84c' },
      iconTheme: { primary: '#c9a84c', secondary: '#101929' },
    });
  };

  return (
    <section className="clothesline-section">
      <div className="clothesline-ambient-light" />

      {/* Top Center Title: "Ronaq-e-Pikar Collection" */}
      <div className="clothesline-brand-header">
        <span className="brand-header-eyebrow">✦ Exclusive Attire ✦</span>
        <h2 className="brand-header-title">
          Ronaq-e-Paikar <em>Collection</em>
        </h2>
      </div>

      {/* The Loose (Dheela) Modern Cable with Catenary Sag (180px Jhool) */}
      <div className="clothesline-cable-wrap">
        <div className="cable-wall-anchor left">
          <div className="cable-anchor-stud" />
        </div>
        <div className="cable-wall-anchor right">
          <div className="cable-anchor-stud" />
        </div>

        <svg
          ref={cableSvgRef}
          className="modern-cable-svg"
          preserveAspectRatio="none"
          viewBox="0 0 1000 240"
        >
          <defs>
            <linearGradient id="deepCableGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8c6a28" />
              <stop offset="15%" stopColor="#d4af37" />
              <stop offset="50%" stopColor="#fff3b8" />
              <stop offset="85%" stopColor="#d4af37" />
              <stop offset="100%" stopColor="#8c6a28" />
            </linearGradient>
            <filter id="deepCableGlow" x="-10%" y="-30%" width="120%" height="160%">
              <feDropShadow dx="0" dy="2.5" stdDeviation="2.5" floodColor="#000000" floodOpacity="0.8" />
            </filter>
          </defs>

          {/* Dheeli Rassi (Deep Catenary Sag from y=25 to y=205) */}
          <path
            d="M 0,25 Q 500,205 1000,25"
            fill="none"
            stroke="url(#deepCableGrad)"
            strokeWidth="2.4"
            strokeLinecap="round"
            filter="url(#deepCableGlow)"
          />
          {/* Subtle top reflection shimmer */}
          <path
            d="M 0,24.5 Q 500,204.5 1000,24.5"
            fill="none"
            stroke="rgba(255, 255, 255, 0.45)"
            strokeWidth="0.8"
          />
        </svg>
      </div>

      {/* Scrollable & Draggable Clothesline Track */}
      <div className="clothesline-wrapper">
        <div
          className="clothesline-track"
          ref={scrollRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onScroll={updatePositions}
          onWheel={handleWheel}
        >
          {products.map((product, index) => {
            const swayClass = `sway-${(index % 5) + 1}`;
            const discountPercent = product.isSale && product.originalPrice
              ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
              : product.discount || 0;

            return (
              <div
                key={product._id || index}
                className={`hanging-item-container ${swayClass}`}
                onClick={(e) => handleDressClick(product, e)}
              >
                <div className="hanger-sway-wrap">
                  {/* Luxury Boutique Designer Hanger - Hook physically loops over cable at y=9px */}
                  <div className="hanger-unit">
                    <svg
                      className="boutique-hanger-svg"
                      viewBox="0 0 160 56"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <defs>
                        <linearGradient id={`goldHanger_${index}`} x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#d4af37" />
                          <stop offset="50%" stopColor="#fff3b0" />
                          <stop offset="100%" stopColor="#aa8323" />
                        </linearGradient>
                        <linearGradient id={`woodBar_${index}`} x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#2b180d" />
                          <stop offset="25%" stopColor="#4d2c18" />
                          <stop offset="50%" stopColor="#663c22" />
                          <stop offset="75%" stopColor="#4d2c18" />
                          <stop offset="100%" stopColor="#2b180d" />
                        </linearGradient>
                      </defs>

                      {/* Hook loops OVER the cable: apex at y=4, wraps around cable at y=9 */}
                      <path
                        d="M 80 26 L 80 13 C 80 4, 93 4, 93 11 C 93 15, 87 17, 85 15"
                        stroke={`url(#goldHanger_${index})`}
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        fill="none"
                      />
                      <circle cx="89" cy="4" r="1.5" fill="#fff3b0" />

                      {/* Swivel brass collar */}
                      <rect x="78" y="24" width="4" height="4" rx="1" fill={`url(#goldHanger_${index})`} />

                      {/* Contoured Luxury Dark Walnut Wood Bar */}
                      <path
                        d="M 12 47 Q 80 27 148 47 C 146 50 142 50 138 48 Q 80 32 22 48 C 18 50 14 50 12 47 Z"
                        fill={`url(#woodBar_${index})`}
                      />

                      {/* Gold End Tips */}
                      <path d="M 12 47 Q 16 46 18 47.5 L 17 49.5 Q 14 48 12 47 Z" fill={`url(#goldHanger_${index})`} />
                      <path d="M 148 47 Q 144 46 142 47.5 L 143 49.5 Q 146 48 148 47 Z" fill={`url(#goldHanger_${index})`} />

                      {/* Subtle Brass Wire Rod */}
                      <line x1="28" y1="45" x2="132" y2="45" stroke={`url(#goldHanger_${index})`} strokeWidth="1.2" opacity="0.8" />

                      {/* Dual Luxury Boutique Clips Holding the Garment */}
                      <rect x="32" y="43" width="7" height="15" rx="1.5" fill={`url(#goldHanger_${index})`} />
                      <line x1="32" y1="48" x2="39" y2="48" stroke="#5a3d00" strokeWidth="1" />

                      <rect x="121" y="43" width="7" height="15" rx="1.5" fill={`url(#goldHanger_${index})`} />
                      <line x1="121" y1="48" x2="128" y2="48" stroke="#5a3d00" strokeWidth="1" />
                    </svg>
                  </div>

                  {/* Dress Card */}
                  <div className="dress-card">
                    <div className="dress-image-wrap">
                      <img
                        src={getProductImage(product)}
                        alt={product.name}
                        className="dress-image"
                        loading="lazy"
                        draggable="false"
                      />
                      <div className="dress-image-overlay" />

                      {/* Minimalist Badges */}
                      <span className="dress-cat-badge">
                        {product.category || 'Collection'}
                      </span>
                      {discountPercent > 0 && (
                        <span className="dress-discount-badge">
                          {discountPercent}% OFF
                        </span>
                      )}

                      {/* Hover Hint */}
                      <div className="dress-click-hint">
                        <FiEye size={13} />
                        <span>View Dress</span>
                      </div>
                    </div>

                    {/* Info Bar */}
                    <div className="dress-details-bar">
                      <div className="dress-name">{product.name}</div>
                      <div className="dress-price-row">
                        <span className="dress-price">
                          Rs. {product.price?.toLocaleString()}
                        </span>
                        {product.originalPrice && product.originalPrice > product.price && (
                          <span className="dress-original-price">
                            Rs. {product.originalPrice?.toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* =========================================================
          QUICK-VIEW MODAL
          ========================================================= */}
      {selectedProduct && (
        <div
          className="dress-modal-backdrop"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="dress-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              className="dress-modal-close-btn"
              onClick={() => setSelectedProduct(null)}
              aria-label="Close"
            >
              <FiX size={20} />
            </button>

            {/* High-Res Showcase Image */}
            <div className="dress-modal-gallery">
              <img
                src={getProductImage(selectedProduct)}
                alt={selectedProduct.name}
                className="dress-modal-img"
              />
            </div>

            {/* Garment Details & Actions */}
            <div className="dress-modal-body">
              <div>
                <div className="dress-modal-header-tag">
                  ✦ {selectedProduct.category} Collection ✦
                </div>
                <h2 className="dress-modal-title">{selectedProduct.name}</h2>

                {/* Price */}
                <div className="dress-modal-price-wrap">
                  <span className="dress-modal-price">
                    Rs. {selectedProduct.price?.toLocaleString()}
                  </span>
                  {selectedProduct.originalPrice && selectedProduct.originalPrice > selectedProduct.price && (
                    <span className="dress-modal-original-price">
                      Rs. {selectedProduct.originalPrice?.toLocaleString()}
                    </span>
                  )}
                  {selectedProduct.discount > 0 && (
                    <span className="dress-modal-discount-pill">
                      {selectedProduct.discount}% OFF
                    </span>
                  )}
                </div>

                {/* Description */}
                <p className="dress-modal-desc">
                  {selectedProduct.description ||
                    'Premium quality fabric tailored with precision and grace. Perfect for festive gatherings, formal events, and everyday luxury.'}
                </p>

                {/* Sizes */}
                {selectedProduct.sizes && selectedProduct.sizes.length > 0 && (
                  <div>
                    <div className="dress-modal-sizes-title">Select Size:</div>
                    <div className="dress-modal-sizes">
                      {selectedProduct.sizes.map((sz) => (
                        <button
                          key={sz}
                          className={`dress-size-pill ${selectedSize === sz ? 'selected' : ''}`}
                          onClick={() => setSelectedSize(sz)}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="dress-modal-actions">
                <button
                  className="btn-add-to-bag"
                  onClick={handleModalAddToCart}
                >
                  <FiShoppingBag size={17} />
                  <span>Add to Bag</span>
                </button>
                <button
                  className="btn-view-details"
                  onClick={() => {
                    navigate(`/product/${selectedProduct._id}`);
                  }}
                >
                  <span>Full Details</span>
                  <FiArrowRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default HangingClothesline;
