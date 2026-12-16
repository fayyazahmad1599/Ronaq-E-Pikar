import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FiArrowRight,
  FiChevronLeft,
  FiChevronRight,
  FiGrid,
  FiColumns,
} from 'react-icons/fi';
import ProductCard from './ProductCard';
import { isMensProduct } from '../utils/imageHelper';
import { getProductPricing } from '../utils/priceHelper';
import './LuxuryWardrobe.css';

const WOMEN_ALMARI_DRESSES = [
  '/images/almari-bridal-dress-v2.png',
  '/images/almari-navy-dress.png',
  '/images/almari-bridal-emerald.png',
  '/images/almari-women-plum.png',
  '/images/almari-bridal-sapphire.png',
  '/images/almari-women-emerald.png',
  '/images/almari-bridal-rose.png',
  '/images/almari-women-teal.png',
  '/images/almari-bridal-plum.png',
  '/images/almari-women-black.png',
];

const MEN_ALMARI_DRESSES = [
  '/images/almari-men-waistcoat.png',
  '/images/almari-men-maroon.png',
  '/images/almari-men-emerald.png',
  '/images/almari-men-camel.png',
  '/images/almari-men-black.png',
  '/images/almari-men-slate.png',
  '/images/almari-men-plum.png',
  '/images/almari-men-olive.png',
  '/images/almari-men-teal.png',
  '/images/almari-men-brown.png',
];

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
    { label: "Men's Wardrobe", value: 'Men' },
    { label: "Women's Wardrobe", value: 'Women' },
  ],
  loading = false,
  ctaText,
  ctaLink,
}) => {
  const navigate = useNavigate();

  // Internal category state if not fully controlled from parent
  const [internalCategory, setInternalCategory] = useState(
    propActiveCategory || categoryOptions[0]?.value || 'All'
  );
  const currentCategory = propActiveCategory !== undefined ? propActiveCategory : internalCategory;

  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'wardrobe'
  const [activeDressKey, setActiveDressKey] = useState(null);

  const scrollRef = useRef(null);
  const isPointerDown = useRef(false);
  const isDragging = useRef(false);
  const startX = useRef(0);
  const initialScrollLeft = useRef(0);
  const totalMovedDistance = useRef(0);
  const isWrapping = useRef(false);

  const handleCategorySelect = (val) => {
    setActiveDressKey(null);
    if (onCategoryChange) {
      onCategoryChange(val);
    } else {
      setInternalCategory(val);
    }
  };

  // Filter products by selected category (interleave Men & Women when 'All' is selected)
  const filteredProducts = useMemo(() => {
    if (!products || products.length === 0) return [];
    if (!currentCategory || currentCategory === 'All') {
      const men = products.filter((p) => p.category?.toLowerCase() === 'men');
      const women = products.filter((p) => p.category?.toLowerCase() === 'women');
      const others = products.filter(
        (p) => !['men', 'women'].includes(p.category?.toLowerCase() || '')
      );
      const mixed = [];
      const maxLen = Math.max(men.length, women.length);
      for (let i = 0; i < maxLen; i += 1) {
        if (i < men.length) mixed.push(men[i]);
        if (i < women.length) mixed.push(women[i]);
      }
      return [...mixed, ...others];
    }
    return products.filter(
      (p) => p.category?.toLowerCase() === currentCategory.toLowerCase()
    );
  }, [products, currentCategory]);

  // Keep a clean, uncrowded rack (~10 dresses per loop set)
  const baseList = useMemo(() => {
    const source = filteredProducts.length > 0 ? filteredProducts : products;
    if (!source || source.length === 0) return [];
    const trimmedSource = source.length > 10 ? source.slice(0, 10) : source;
    let list = [...trimmedSource];
    while (list.length < 10) {
      list = [...list, ...trimmedSource];
    }
    let menCounter = 0;
    let womenCounter = 0;
    return list.map((item) => {
      if (isMensProduct(item)) {
        const img = MEN_ALMARI_DRESSES[menCounter % MEN_ALMARI_DRESSES.length];
        menCounter += 1;
        return { ...item, _almariImg: img, _toneVariant: 'almari-tone-0' };
      }
      const img = WOMEN_ALMARI_DRESSES[womenCounter % WOMEN_ALMARI_DRESSES.length];
      womenCounter += 1;
      return { ...item, _almariImg: img, _toneVariant: 'almari-tone-0' };
    });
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

  const wrapRafRef = useRef(null);

  // Instant scroll helper so wrapping/centering never triggers smooth auto-scrolling
  const jumpToScrollLeft = useCallback((track, left) => {
    isWrapping.current = true;
    track.scrollTo({ left, behavior: 'instant' });
    if (wrapRafRef.current) {
      cancelAnimationFrame(wrapRafRef.current);
    }
    wrapRafRef.current = requestAnimationFrame(() => {
      isWrapping.current = false;
      wrapRafRef.current = null;
    });
  }, []);

  // Initialize scroll position in the center set (Set 2) whenever Almari view opens or items change
  const resetToCenter = useCallback(() => {
    const track = scrollRef.current;
    if (!track || baseList.length === 0) return;
    const singleSetWidth = track.scrollWidth / 3;
    if (singleSetWidth > 0) {
      jumpToScrollLeft(track, singleSetWidth);
    }
  }, [baseList, jumpToScrollLeft]);

  useEffect(() => {
    if (viewMode !== 'wardrobe') return undefined;
    const rafId = requestAnimationFrame(() => {
      resetToCenter();
    });
    return () => {
      cancelAnimationFrame(rafId);
      if (wrapRafRef.current) {
        cancelAnimationFrame(wrapRafRef.current);
        wrapRafRef.current = null;
      }
    };
  }, [resetToCenter, currentCategory, viewMode]);

  // Infinite Wrap Engine: Seamless instant boundary check on user scroll
  const handleScroll = () => {
    const track = scrollRef.current;
    if (!track || isWrapping.current || baseList.length === 0) return;
    const singleSetWidth = track.scrollWidth / 3;
    const maxScroll = track.scrollWidth - track.clientWidth;
    if (singleSetWidth <= 50 || maxScroll <= 80) return;

    // Scrolled near right end -> wrap back by one set seamlessly
    if (track.scrollLeft >= maxScroll - 40) {
      jumpToScrollLeft(track, track.scrollLeft - singleSetWidth);
      if (isPointerDown.current) {
        initialScrollLeft.current -= singleSetWidth;
      }
    }
    // Scrolled near left end -> wrap forward by one set seamlessly
    else if (track.scrollLeft <= 40) {
      jumpToScrollLeft(track, track.scrollLeft + singleSetWidth);
      if (isPointerDown.current) {
        initialScrollLeft.current += singleSetWidth;
      }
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

  // Click on dress item: First click turns dress to front side; second click opens product details
  const handleDressClick = (product, dressKey, almariImg, e) => {
    if (isDragging.current || totalMovedDistance.current > 6) {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      return;
    }
    if (e) {
      e.stopPropagation();
    }
    if (activeDressKey !== dressKey) {
      setActiveDressKey(dressKey);
      return;
    }
    navigate(`/product/${product._id}`, {
      state: { almariImage: almariImg },
    });
  };

  // Moving mouse onto another dress resets any previously clicked dress back to side position without opening the hovered dress
  const handleDressPointerEnter = (dressKey, e) => {
    if (isPointerDown.current || isDragging.current) return;
    if (e.pointerType === 'mouse' && activeDressKey && activeDressKey !== dressKey) {
      setActiveDressKey(null);
    }
  };

  // Rail Scroll step buttons (< and >) with infinite wrap protection
  const scrollRail = (direction) => {
    const track = scrollRef.current;
    if (!track || baseList.length === 0) return;
    const singleSetWidth = track.scrollWidth / 3;
    const maxScroll = track.scrollWidth - track.clientWidth;
    const distance = 380;

    if (direction === 'right') {
      if (track.scrollLeft >= maxScroll - distance - 40) {
        jumpToScrollLeft(track, track.scrollLeft - singleSetWidth);
      }
      track.scrollBy({ left: distance, behavior: 'smooth' });
    } else {
      if (track.scrollLeft <= distance + 40) {
        jumpToScrollLeft(track, track.scrollLeft + singleSetWidth);
      }
      track.scrollBy({ left: -distance, behavior: 'smooth' });
    }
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
        {eyebrow && (
          <div className="wardrobe-eyebrow">
            <span>✦</span> {eyebrow} <span>✦</span>
          </div>
        )}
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
              className={`view-switch-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => {
                setActiveDressKey(null);
                setViewMode('grid');
              }}
              title="Grid View"
            >
              <FiGrid size={13} />
              <span>Grid View</span>
            </button>
            <button
              className={`view-switch-btn ${viewMode === 'wardrobe' ? 'active' : ''}`}
              onClick={() => {
                setActiveDressKey(null);
                setViewMode('wardrobe');
              }}
              title="Almari (Wardrobe) View"
            >
              <FiColumns size={13} />
              <span>Almari View</span>
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="loader-wrap"><div className="loader" /></div>
      ) : viewMode === 'grid' ? (
        /* Clean 4-column Product Cards Grid */
        <div className="container" style={{ marginTop: 24 }}>
          <div className="products-grid">
            {filteredProducts.slice(0, 8).map((product, idx) => (
              <ProductCard key={product._id} product={product} cardIndex={idx} />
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
          <div
            className="almari-interior"
            onClick={() => {
              if (!isDragging.current && totalMovedDistance.current <= 6) {
                setActiveDressKey(null);
              }
            }}
          >
            <div className="almari-panel-lines" />
            <div className="almari-spotlight-glow" />

            {/* Heavy Brass / Polished Gold Hanging Rail (The Pipe) */}
            <div className="wardrobe-rail-container">
              <div className="rail-wall-flange left">
                <div className="rail-wall-flange-ring" />
              </div>
              <div className="rail-wall-flange right">
                <div className="rail-wall-flange-ring" />
              </div>
              <div className="wardrobe-solid-pipe" />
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
                className={`wardrobe-track ${activeDressKey ? 'has-active' : ''}`}
                ref={scrollRef}
                onScroll={handleScroll}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
              >
                {loopProducts.map((product, idx) => {
                  const dressKey = product._loopId || `${product._id}-${idx}`;
                  const isFront = activeDressKey === dressKey;
                  const almariImg = product._almariImg || WOMEN_ALMARI_DRESSES[0];
                  const swayVariant = `sway-var-${(idx % 5) + 1}`;
                  const toneVariant = product._toneVariant || 'almari-tone-0';
                  const { currentPrice } = getProductPricing(product);

                  return (
                    <div
                      key={dressKey}
                      className={`wardrobe-item-hanger ${swayVariant} ${toneVariant} ${isFront ? 'is-front' : ''}`}
                      onClick={(e) => handleDressClick(product, dressKey, almariImg, e)}
                      onPointerEnter={(e) => handleDressPointerEnter(dressKey, e)}
                      title={product.name}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') handleDressClick(product, dressKey, almariImg, e);
                      }}
                    >
                      <svg
                        className="almari-real-hook-svg"
                        viewBox="0 0 22 26"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        aria-hidden="true"
                      >
                        <defs>
                          <linearGradient
                            id={`almariSteelHook_${idx}`}
                            x1="0%"
                            y1="0%"
                            x2="100%"
                            y2="100%"
                          >
                            <stop offset="0%" stopColor="#f8fafc" />
                            <stop offset="45%" stopColor="#cbd5e1" />
                            <stop offset="80%" stopColor="#64748b" />
                            <stop offset="100%" stopColor="#334155" />
                          </linearGradient>
                        </defs>
                        {/* Top wire hook wrapping over top & front of pipe (back stem hidden behind pipe) */}
                        <path
                          d="M 7.5 4.2 C 7.5 1.4, 14.5 1.4, 14.5 5.2 L 14.5 10"
                          stroke={`url(#almariSteelHook_${idx})`}
                          strokeWidth="2.3"
                          strokeLinecap="round"
                          fill="none"
                        />
                        {/* Lower wire stem exiting from behind bottom of pipe into wooden hanger */}
                        <path
                          d="M 11 13 L 11 22"
                          stroke={`url(#almariSteelHook_${idx})`}
                          strokeWidth="2.3"
                          strokeLinecap="round"
                          fill="none"
                        />
                        {/* Brass/steel collar anchored flush into wooden hanger apex */}
                        <rect
                          x="9"
                          y="18.5"
                          width="4"
                          height="3.2"
                          rx="1"
                          fill="#64748b"
                          stroke="#334155"
                          strokeWidth="0.5"
                        />
                      </svg>
                      <div className="wardrobe-dress-3d">
                        <img
                          src={almariImg}
                          alt={product.name}
                          className="almari-hanging-dress-img"
                          loading="lazy"
                          draggable="false"
                        />
                        {isFront && (
                          <button
                            type="button"
                            className="almari-front-pill"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/product/${product._id}`, {
                                state: { almariImage: almariImg },
                              });
                            }}
                          >
                            <span className="almari-front-pill-name">{product.name}</span>
                            {currentPrice > 0 && (
                              <span className="almari-front-pill-price">
                                Rs. {currentPrice.toLocaleString()}
                              </span>
                            )}
                            <FiArrowRight size={13} />
                          </button>
                        )}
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
            <span className="almari-floor-hint">
              Click any dress for front view • Drag or use arrows to browse
            </span>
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
