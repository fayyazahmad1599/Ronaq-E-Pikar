import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToCart } from '../store/cartSlice';
import { getProductImage } from '../utils/imageHelper';
import toast from 'react-hot-toast';
import {
  FiEye,
  FiShoppingBag,
  FiArrowRight,
  FiChevronLeft,
  FiChevronRight,
  FiGrid,
  FiColumns,
} from 'react-icons/fi';
import ProductCard from './ProductCard';
import './LuxuryWardrobe.css';

const LuxuryWardrobe = ({
  sectionId = 'wardrobe',
  title = 'Our',
  titleAccent = 'Collection',
  eyebrow = 'ROYAL BOUTIQUE ATTIRE',
  subtitle = 'Experience our designer ensembles suspended in a royal walk-in wardrobe. Gently slide the rail or hover over any attire to inspect fine craft and cuts.',
  products = [],
  activeCategory: propActiveCategory,
  onCategoryChange,
  showCategoryTabs = true,
  categoryOptions = [
    { label: "👔 Men's Wardrobe", value: 'Men' },
    { label: "👗 Women's Wardrobe", value: 'Women' },
  ],
  loading = false,
  ctaText,
  ctaLink,
}) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Internal category state if not fully controlled from parent
  const [internalCategory, setInternalCategory] = useState(
    propActiveCategory || categoryOptions[0]?.value || 'All'
  );
  const currentCategory = propActiveCategory !== undefined ? propActiveCategory : internalCategory;

  const [viewMode, setViewMode] = useState('wardrobe'); // 'wardrobe' | 'grid'

  const scrollRef = useRef(null);
  const isPointerDown = useRef(false);
  const isDragging = useRef(false);
  const startX = useRef(0);
  const initialScrollLeft = useRef(0);
  const totalMovedDistance = useRef(0);
  const isWrapping = useRef(false);

  const handleCategorySelect = (val) => {
    if (onCategoryChange) {
      onCategoryChange(val);
    } else {
      setInternalCategory(val);
    }
  };

  // Filter products by selected category
  const filteredProducts = useMemo(() => {
    if (!products || products.length === 0) return [];
    if (!currentCategory || currentCategory === 'All') return products;
    return products.filter(
      (p) => p.category?.toLowerCase() === currentCategory.toLowerCase()
    );
  }, [products, currentCategory]);

  // Ensure base list has at least 8 items so continuous loop is never shorter than screen
  const baseList = useMemo(() => {
    const source = filteredProducts.length > 0 ? filteredProducts : products;
    if (!source || source.length === 0) return [];
    let list = [...source];
    while (list.length < 8) {
      list = [...list, ...source];
    }
    return list;
  }, [filteredProducts, products]);

  // Triplicate the list for a truly seamless infinite loop [Set 1, Set 2 (Center), Set 3]
  const loopProducts = useMemo(() => {
    if (baseList.length === 0) return [];
    return [
      ...baseList.map((item, idx) => ({ ...item, _loopId: `s1-${idx}` })),
      ...baseList.map((item, idx) => ({ ...item, _loopId: `s2-${idx}` })),
      ...baseList.map((item, idx) => ({ ...item, _loopId: `s3-${idx}` })),
    ];
  }, [baseList]);

  // Initialize scroll position in the center set (Set 2) whenever items change
  const resetToCenter = useCallback(() => {
    const track = scrollRef.current;
    if (!track || baseList.length === 0) return;
    const singleSetWidth = track.scrollWidth / 3;
    if (singleSetWidth > 0) {
      isWrapping.current = true;
      track.scrollLeft = singleSetWidth;
      setTimeout(() => {
        isWrapping.current = false;
      }, 50);
    }
  }, [baseList]);

  useEffect(() => {
    const timer = setTimeout(() => {
      resetToCenter();
    }, 60);
    return () => clearTimeout(timer);
  }, [resetToCenter, currentCategory]);

  // Infinite Wrap Engine: Seamless boundary check on scroll
  const handleScroll = () => {
    const track = scrollRef.current;
    if (!track || isWrapping.current || baseList.length === 0) return;
    const singleSetWidth = track.scrollWidth / 3;
    if (singleSetWidth <= 50) return;

    // Scrolled past Set 2 into Set 3 -> wrap back to Set 2 seamlessly
    if (track.scrollLeft >= singleSetWidth * 2 - 10) {
      isWrapping.current = true;
      track.scrollLeft -= singleSetWidth;
      if (isPointerDown.current) {
        initialScrollLeft.current -= singleSetWidth;
      }
      isWrapping.current = false;
    }
    // Scrolled backwards past Set 2 into Set 1 -> wrap forward to Set 2 seamlessly
    else if (track.scrollLeft <= 40) {
      isWrapping.current = true;
      track.scrollLeft += singleSetWidth;
      if (isPointerDown.current) {
        initialScrollLeft.current += singleSetWidth;
      }
      isWrapping.current = false;
    }
  };

  // Pointer drag events for smooth scrolling along the wardrobe rail
  const handlePointerDown = (e) => {
    isPointerDown.current = true;
    isDragging.current = false;
    totalMovedDistance.current = 0;
    startX.current = e.clientX;
    initialScrollLeft.current = scrollRef.current ? scrollRef.current.scrollLeft : 0;
  };

  const handlePointerMove = (e) => {
    if (!isPointerDown.current || !scrollRef.current) return;
    const deltaX = e.clientX - startX.current;
    totalMovedDistance.current = Math.abs(deltaX);

    if (totalMovedDistance.current > 5) {
      isDragging.current = true;
      scrollRef.current.classList.add('is-dragging');
      scrollRef.current.scrollLeft = initialScrollLeft.current - deltaX;
      handleScroll();
    }
  };

  const handlePointerUp = () => {
    isPointerDown.current = false;
    if (scrollRef.current) {
      scrollRef.current.classList.remove('is-dragging');
    }
    setTimeout(() => {
      isDragging.current = false;
    }, 60);
  };

  // Click on dress item: Navigate directly to product full details
  const handleDressClick = (product, e) => {
    if (isDragging.current || totalMovedDistance.current > 6) {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      return;
    }
    navigate(`/product/${product._id}`);
  };

  // Horizontal wheel scroll
  const handleWheel = (e) => {
    if (!scrollRef.current) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      scrollRef.current.scrollLeft += e.deltaX;
    } else {
      scrollRef.current.scrollLeft += e.deltaY * 0.85;
    }
    handleScroll();
  };

  // Rail Scroll step buttons (< and >) with infinite wrap protection
  const scrollRail = (direction) => {
    const track = scrollRef.current;
    if (!track || baseList.length === 0) return;
    const singleSetWidth = track.scrollWidth / 3;
    const distance = 380;

    if (direction === 'right') {
      if (track.scrollLeft >= singleSetWidth * 2 - distance) {
        track.scrollLeft -= singleSetWidth;
      }
      track.scrollBy({ left: distance, behavior: 'smooth' });
    } else {
      if (track.scrollLeft <= distance + 40) {
        track.scrollLeft += singleSetWidth;
      }
      track.scrollBy({ left: -distance, behavior: 'smooth' });
    }
  };

  // Instant Add to Cart
  const handleAddToCart = (product, e) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    const size = product.sizes?.[0] || 'M';
    const color = product.colors?.[0] || '';
    dispatch(
      addToCart({
        ...product,
        qty: 1,
        size,
        color,
      })
    );
    window.dispatchEvent(new Event('open-cart'));
    toast.success(`${product.name} added to cart!`, {
      style: { background: '#0e1726', color: '#ffffff', border: '1px solid #c9a84c' },
      iconTheme: { primary: '#c9a84c', secondary: '#0e1726' },
    });
  };

  const finalCtaLink =
    ctaLink ||
    (currentCategory === 'Women' ? '/women' : currentCategory === 'Men' ? '/men' : '/products');
  const finalCtaText =
    ctaText ||
    (currentCategory === 'Women'
      ? "Explore Complete Women's Wardrobe"
      : currentCategory === 'Men'
      ? "Explore Complete Men's Wardrobe"
      : 'Explore Entire Collection');

  return (
    <section className="luxury-wardrobe-section" id={sectionId}>
      <div className="wardrobe-bg-pattern" />

      {/* Header & Compartment Switcher */}
      <div className="wardrobe-header">
        <div className="wardrobe-eyebrow">
          <span>✦</span> {eyebrow} <span>✦</span>
        </div>
        <h2 className="wardrobe-title">
          {title} <em>{titleAccent}</em>
        </h2>
        {subtitle && <p className="wardrobe-subtitle">{subtitle}</p>}

        {/* Tabs & View Switcher */}
        <div className="wardrobe-tabs-bar">
          {showCategoryTabs &&
            categoryOptions.map((opt) => {
              const count =
                opt.value === 'All'
                  ? products.length
                  : products.filter(
                      (p) => p.category?.toLowerCase() === opt.value.toLowerCase()
                    ).length;

              return (
                <button
                  key={opt.value}
                  className={`wardrobe-tab-btn ${currentCategory === opt.value ? 'active' : ''}`}
                  onClick={() => handleCategorySelect(opt.value)}
                >
                  <span>{opt.label}</span>
                  <span className="wardrobe-count-pill">{count}</span>
                </button>
              );
            })}

          {/* Optional View Switcher */}
          <div className="wardrobe-view-switch">
            <button
              className={`view-switch-btn ${viewMode === 'wardrobe' ? 'active' : ''}`}
              onClick={() => setViewMode('wardrobe')}
              title="Almari (Wardrobe) View"
            >
              <FiColumns size={13} />
              <span>Almari View</span>
            </button>
            <button
              className={`view-switch-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
              title="Grid View"
            >
              <FiGrid size={13} />
              <span>Grid View</span>
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="loader-wrap"><div className="loader" /></div>
      ) : viewMode === 'grid' ? (
        /* Classic Grid Mode fallback */
        <div className="container" style={{ marginTop: 24 }}>
          <div className="products-grid">
            {filteredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </div>
      ) : (
        /* =========================================================
           ROYAL ALMARI (FULL-WIDTH SEAMLESS INFINITE LOOP)
           ========================================================= */
        <div className="almari-cabinet-frame">
          {/* Top Wardrobe Ceiling with Recessed Downlights */}
          <div className="almari-ceiling">
            <div className="almari-crown-trim" />
            {[...Array(8)].map((_, i) => (
              <div key={i} className="almari-spotlight-fixture">
                <div className="spotlight-outer-bezel">
                  <div className="spotlight-inner-cup">
                    <div className="spotlight-led-emitter" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Almari Interior Compartment */}
          <div className="almari-interior">
            <div className="almari-panel-lines" />

            {/* Heavy Brass / Polished Gold Hanging Rail (The Pipe) */}
            <div className="wardrobe-rail-container">
              <div className="rail-wall-flange left">
                <div className="rail-wall-flange-ring" />
              </div>
              <div className="rail-wall-flange right">
                <div className="rail-wall-flange-ring" />
              </div>
              <div className="wardrobe-solid-pipe">
                <div className="wardrobe-pipe-shine" />
              </div>
            </div>

            {/* Navigation Brass Arrows */}
            <button
              className="wardrobe-nav-btn prev"
              onClick={() => scrollRail('left')}
              aria-label="Previous dresses"
            >
              <FiChevronLeft size={24} />
            </button>
            <button
              className="wardrobe-nav-btn next"
              onClick={() => scrollRail('right')}
              aria-label="Next dresses"
            >
              <FiChevronRight size={24} />
            </button>

            {/* Scrollable & Draggable Infinite Loop Wardrobe Track */}
            <div className="wardrobe-track-viewport">
              <div
                className="wardrobe-track"
                ref={scrollRef}
                onScroll={handleScroll}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onWheel={handleWheel}
              >
                {loopProducts.map((product, idx) => {
                  const swayVariant = `sway-var-${(idx % 5) + 1}`;
                  const discountPercent =
                    product.isSale && product.originalPrice
                      ? Math.round(
                          ((product.originalPrice - product.price) /
                            product.originalPrice) *
                            100
                        )
                      : product.discount || 0;

                  return (
                    <div
                      key={product._loopId || `${product._id}-${idx}`}
                      className={`wardrobe-item-hanger ${swayVariant}`}
                      onClick={(e) => handleDressClick(product, e)}
                    >
                      {/* Luxury Boutique Hanger - Hook physically loops over the rail pipe at top */}
                      <div className="hanger-svg-box">
                        <svg
                          className="boutique-hanger-svg"
                          viewBox="0 0 160 56"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <defs>
                            <linearGradient
                              id={`almariGoldHook_${idx}`}
                              x1="0%"
                              y1="0%"
                              x2="100%"
                              y2="100%"
                            >
                              <stop offset="0%" stopColor="#fff3b0" />
                              <stop offset="35%" stopColor="#d4af37" />
                              <stop offset="70%" stopColor="#aa8323" />
                              <stop offset="100%" stopColor="#66490e" />
                            </linearGradient>
                            <linearGradient
                              id={`almariWoodShoulder_${idx}`}
                              x1="0%"
                              y1="0%"
                              x2="100%"
                              y2="0%"
                            >
                              <stop offset="0%" stopColor="#241309" />
                              <stop offset="25%" stopColor="#4a2a16" />
                              <stop offset="50%" stopColor="#693b1d" />
                              <stop offset="75%" stopColor="#4a2a16" />
                              <stop offset="100%" stopColor="#241309" />
                            </linearGradient>
                          </defs>

                          {/* Hook loops OVER the hanging pipe: apex at y=3, loop rests on y=10 */}
                          <path
                            d="M 80 25 L 80 12 C 80 4, 93 4, 93 11 C 93 15, 87 18, 84 15"
                            stroke={`url(#almariGoldHook_${idx})`}
                            strokeWidth="3"
                            strokeLinecap="round"
                            fill="none"
                          />
                          {/* Polished Hook Ball Tip */}
                          <circle cx="89" cy="4" r="1.6" fill="#fff5cc" />

                          {/* Brass Swivel Collar */}
                          <rect
                            x="77.5"
                            y="23"
                            width="5"
                            height="5"
                            rx="1.5"
                            fill={`url(#almariGoldHook_${idx})`}
                          />

                          {/* Contoured Dark Walnut Wooden Shoulder Bar */}
                          <path
                            d="M 12 47 Q 80 26 148 47 C 146 50 142 50 138 48 Q 80 31 22 48 C 18 50 14 50 12 47 Z"
                            fill={`url(#almariWoodShoulder_${idx})`}
                          />

                          {/* Polished Gold Shoulder End Caps */}
                          <path
                            d="M 12 47 Q 16 46 18 47.5 L 17 49.5 Q 14 48 12 47 Z"
                            fill={`url(#almariGoldHook_${idx})`}
                          />
                          <path
                            d="M 148 47 Q 144 46 142 47.5 L 143 49.5 Q 146 48 148 47 Z"
                            fill={`url(#almariGoldHook_${idx})`}
                          />

                          {/* Gold Emblem Inset on Hanger */}
                          <circle cx="80" cy="35" r="3.2" fill={`url(#almariGoldHook_${idx})`} />
                          <circle cx="80" cy="35" r="1.6" fill="#1b1008" />

                          {/* Bottom Trouser Cross-Bar */}
                          <line
                            x1="26"
                            y1="46"
                            x2="134"
                            y2="46"
                            stroke={`url(#almariGoldHook_${idx})`}
                            strokeWidth="1.4"
                            opacity="0.85"
                          />

                          {/* Dual Boutique Clips Holding the Garment */}
                          <rect
                            x="32"
                            y="43"
                            width="7.5"
                            height="16"
                            rx="2"
                            fill={`url(#almariGoldHook_${idx})`}
                          />
                          <line
                            x1="32"
                            y1="49"
                            x2="39.5"
                            y2="49"
                            stroke="#4a340b"
                            strokeWidth="1"
                          />

                          <rect
                            x="120.5"
                            y="43"
                            width="7.5"
                            height="16"
                            rx="2"
                            fill={`url(#almariGoldHook_${idx})`}
                          />
                          <line
                            x1="120.5"
                            y1="49"
                            x2="128"
                            y2="49"
                            stroke="#4a340b"
                            strokeWidth="1"
                          />
                        </svg>
                      </div>

                      {/* Dress Garment Card */}
                      <div className="hanger-dress-card">
                        <div className="hanger-dress-media">
                          <img
                            src={getProductImage(product)}
                            alt={product.name}
                            className="hanger-dress-img"
                            loading="lazy"
                            draggable="false"
                          />
                          <div className="hanger-dress-gradient-scrim" />

                          {/* Badges */}
                          <span className="hanger-cat-pill">
                            {product.category || 'Luxury'}
                          </span>
                          {discountPercent > 0 && (
                            <span className="hanger-discount-pill">
                              {discountPercent}% OFF
                            </span>
                          )}

                          {/* Hover Action Buttons */}
                          <div className="hanger-hover-actions">
                            <button
                              className="hanger-quick-btn"
                              onClick={(e) => handleDressClick(product, e)}
                            >
                              <FiEye size={13} />
                              <span>Full Details</span>
                            </button>
                            <button
                              className="hanger-cart-icon-btn"
                              onClick={(e) => handleAddToCart(product, e)}
                              title="Add to Bag"
                            >
                              <FiShoppingBag size={14} />
                            </button>
                          </div>
                        </div>

                        {/* Garment Details */}
                        <div className="hanger-dress-info">
                          <div className="hanger-dress-name">{product.name}</div>
                          <div className="hanger-price-row">
                            <span className="hanger-curr-price">
                              Rs. {product.price?.toLocaleString()}
                            </span>
                            {product.originalPrice &&
                              product.originalPrice > product.price && (
                                <span className="hanger-orig-price">
                                  Rs. {product.originalPrice?.toLocaleString()}
                                </span>
                              )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bottom Polished Almari Shelf / Floor */}
          <div className="almari-floor">
            <div className="almari-floor-strip" />
          </div>
        </div>
      )}

      {/* Bottom CTA Button */}
      <div className="wardrobe-cta-wrap">
        <Link to={finalCtaLink} className="wardrobe-cta-btn">
          <span>{finalCtaText}</span>
          <FiArrowRight size={17} />
        </Link>
      </div>
    </section>
  );
};

export default LuxuryWardrobe;
