import React, { useState, useRef, useMemo, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FiArrowRight,
  FiChevronLeft,
  FiChevronRight,
} from 'react-icons/fi';
import { getProductPricing } from '../utils/priceHelper';
import './LuxuryWardrobe.css';

const ALMARI_DRESS_CATALOG = [
  { almariImg: '/images/almari-bridal-dress-v2.png', modelImg: '/images/runway-model-1.png', modelFilter: 'none' },
  { almariImg: '/images/almari-navy-dress.png', modelImg: '/images/runway-model-6.png', modelFilter: 'none' },
  { almariImg: '/images/almari-bridal-emerald.png', modelImg: '/images/runway-model-3.png', modelFilter: 'none' },
  { almariImg: '/images/almari-women-plum.png', modelImg: '/images/runway-model-7.png', modelFilter: 'hue-rotate(-36deg) saturate(1.08)' },
  { almariImg: '/images/almari-bridal-sapphire.png', modelImg: '/images/runway-model-1.png', modelFilter: 'hue-rotate(210deg) saturate(1.06)' },
  { almariImg: '/images/almari-women-emerald.png', modelImg: '/images/runway-model-3.png', modelFilter: 'none' },
  { almariImg: '/images/almari-bridal-rose.png', modelImg: '/images/runway-model-4.png', modelFilter: 'none' },
  { almariImg: '/images/almari-women-teal.png', modelImg: '/images/runway-model-3.png', modelFilter: 'hue-rotate(28deg) saturate(1.04)' },
  { almariImg: '/images/almari-bridal-plum.png', modelImg: '/images/runway-model-1.png', modelFilter: 'hue-rotate(-44deg) saturate(1.05)' },
  { almariImg: '/images/almari-women-black.png', modelImg: '/images/runway-model-5.png', modelFilter: 'none' },
];

const DEFAULT_CENTER_MODEL = '/images/runway-model-4.png';

// Exact 3D perspective coordinates along the curved brass rods (starry-dome 16:9 showroom)
const LEFT_RACK_SLOTS = [
  { left: '4.2%',  top: '36.2%', height: '47.5%', width: '7.6%', zIndex: 14 },
  { left: '9.8%',  top: '37.4%', height: '45.0%', width: '7.2%', zIndex: 13 },
  { left: '15.3%', top: '38.5%', height: '42.8%', width: '6.9%', zIndex: 12 },
  { left: '20.7%', top: '39.4%', height: '40.6%', width: '6.6%', zIndex: 11 },
  { left: '26.0%', top: '40.2%', height: '38.6%', width: '6.3%', zIndex: 10 },
  { left: '31.2%', top: '40.8%', height: '36.8%', width: '6.0%', zIndex: 9 },
  { left: '36.3%', top: '41.3%', height: '35.2%', width: '5.8%', zIndex: 8 },
];

const RIGHT_RACK_SLOTS = [
  { left: '57.9%', top: '41.3%', height: '35.2%', width: '5.8%', zIndex: 8 },
  { left: '62.8%', top: '40.8%', height: '36.8%', width: '6.0%', zIndex: 9 },
  { left: '67.7%', top: '40.2%', height: '38.6%', width: '6.3%', zIndex: 10 },
  { left: '72.7%', top: '39.4%', height: '40.6%', width: '6.6%', zIndex: 11 },
  { left: '77.8%', top: '38.5%', height: '42.8%', width: '6.9%', zIndex: 12 },
  { left: '83.0%', top: '37.4%', height: '45.0%', width: '7.2%', zIndex: 13 },
  { left: '88.2%', top: '36.2%', height: '47.5%', width: '7.6%', zIndex: 14 },
];

const renderRackSlot = ({
  product,
  slot,
  dressKey,
  idx,
  side,
  isFront,
  onClick,
  onPointerEnter,
  onNavigate,
}) => {
  const almariImg = product._almariImg || ALMARI_DRESS_CATALOG[0].almariImg;
  const swayVariant = `sway-var-${(idx % 5) + 1}`;
  const { currentPrice } = getProductPricing(product);

  return (
    <div
      key={dressKey}
      className={`wardrobe-item-hanger ${swayVariant} ${isFront ? 'is-front' : ''}`}
      style={{
        left: slot.left,
        top: slot.top,
        height: slot.height,
        width: slot.width,
        zIndex: isFront ? 40 : slot.zIndex,
      }}
      onClick={(e) => onClick(product, dressKey, almariImg, e)}
      onPointerEnter={(e) => onPointerEnter(dressKey, e)}
      title={product.name}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onClick(product, dressKey, almariImg, e);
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
          <linearGradient id={`hookGrad-${side}-${idx}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fef3c7" />
            <stop offset="45%" stopColor="#d4a359" />
            <stop offset="100%" stopColor="#7c5b28" />
          </linearGradient>
        </defs>
        <path
          d="M11 18.8V14.2C11 12.6 15.8 11.4 15.8 7.5C15.8 4.4 13.5 2.4 10.6 2.4C7.8 2.4 5.7 4.4 5.7 6.8C5.7 7.9 6.3 8.8 7.1 9.2"
          stroke={`url(#hookGrad-${side}-${idx})`}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <rect
          x="9"
          y="18.5"
          width="4"
          height="3.2"
          rx="1"
          fill="#a67c37"
          stroke="#5c4218"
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
              onNavigate(product, almariImg);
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
};

const LuxuryWardrobe = ({
  sectionId = 'wardrobe',
  title = 'Our',
  titleAccent = 'Collection',
  eyebrow = 'ROYAL BOUTIQUE ATTIRE',
  subtitle = 'Experience our designer ensembles suspended in a royal walk-in wardrobe. Gently slide the rail or hover over any attire to inspect fine craft and cuts.',
  products = [],
  activeCategory: propActiveCategory,
  categoryOptions = [
    { label: 'New Arrival Collection', value: 'All' },
  ],
  loading = false,
  ctaText,
  ctaLink,
}) => {
  const navigate = useNavigate();

  const currentCategory =
    propActiveCategory !== undefined
      ? propActiveCategory
      : categoryOptions[0]?.value || 'All';

  const [activeDressKey, setActiveDressKey] = useState(null);
  const [selectedTryOn, setSelectedTryOn] = useState(null);
  const [rackOffset, setRackOffset] = useState(0);

  const isPointerDown = useRef(false);
  const startX = useRef(0);
  const movedDist = useRef(0);

  const womenOnlyProducts = useMemo(() => {
    if (!products || products.length === 0) return [];
    return products.filter((p) => p.category?.toLowerCase() !== 'men');
  }, [products]);

  const matchCategoryOrSub = useCallback((product, targetValue) => {
    if (!targetValue || targetValue === 'All' || targetValue.toLowerCase() === 'women') {
      return true;
    }
    const targets = targetValue
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    const cat = (product.category || '').toLowerCase();
    const sub = (product.subCategory || '').toLowerCase();
    return targets.includes(cat) || targets.includes(sub);
  }, []);

  const filteredProducts = useMemo(() => {
    if (womenOnlyProducts.length === 0) return [];
    return womenOnlyProducts.filter((p) => matchCategoryOrSub(p, currentCategory));
  }, [womenOnlyProducts, currentCategory, matchCategoryOrSub]);

  // Ensure at least 14 items (7 left + 7 right) for full curved racks
  const baseList = useMemo(() => {
    const source = filteredProducts.length > 0 ? filteredProducts : womenOnlyProducts;
    if (!source || source.length === 0) return [];
    let list = [...source];
    while (list.length < 14) {
      list = [...list, ...source];
    }
    return list.map((item, idx) => {
      const entry = ALMARI_DRESS_CATALOG[idx % ALMARI_DRESS_CATALOG.length];
      return {
        ...item,
        _almariImg: entry.almariImg,
        _modelImg: entry.modelImg,
        _modelFilter: entry.modelFilter,
      };
    });
  }, [filteredProducts, womenOnlyProducts]);

  const leftItems = useMemo(() => {
    if (baseList.length === 0) return [];
    return LEFT_RACK_SLOTS.map((_, i) => baseList[(rackOffset + i) % baseList.length]);
  }, [baseList, rackOffset]);

  const rightItems = useMemo(() => {
    if (baseList.length === 0) return [];
    return RIGHT_RACK_SLOTS.map((_, i) => baseList[(rackOffset + 7 + i) % baseList.length]);
  }, [baseList, rackOffset]);

  const stepRacks = useCallback(
    (delta) => {
      if (baseList.length === 0) return;
      setActiveDressKey(null);
      setRackOffset((prev) => (prev + delta + baseList.length) % baseList.length);
    },
    [baseList.length]
  );

  const handlePointerDown = (e) => {
    isPointerDown.current = true;
    startX.current = e.clientX;
    movedDist.current = 0;
  };

  const handlePointerMove = (e) => {
    if (!isPointerDown.current) return;
    const dx = e.clientX - startX.current;
    movedDist.current = Math.abs(dx);
    if (movedDist.current >= 55) {
      stepRacks(dx < 0 ? 1 : -1);
      startX.current = e.clientX;
    }
  };

  const handlePointerUp = () => {
    isPointerDown.current = false;
  };

  const handleNavigate = useCallback(
    (product, almariImg) => {
      navigate(`/product/${product._id}`, {
        state: { almariImage: almariImg },
      });
    },
    [navigate]
  );

  const handleDressClick = (product, dressKey, almariImg, e) => {
    if (movedDist.current > 10) {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      return;
    }
    if (e) e.stopPropagation();
    if (activeDressKey !== dressKey) {
      setActiveDressKey(dressKey);
      setSelectedTryOn({
        product,
        almariImg,
        modelImg: product._modelImg || DEFAULT_CENTER_MODEL,
        modelFilter: product._modelFilter || 'none',
      });
      return;
    }
    handleNavigate(product, almariImg);
  };

  const handleDressPointerEnter = (dressKey, e) => {
    if (isPointerDown.current) return;
    if (e.pointerType === 'mouse' && activeDressKey && activeDressKey !== dressKey) {
      setActiveDressKey(null);
    }
  };

  const finalCtaLink = ctaLink || '/women';
  const finalCtaText = ctaText || "Explore Complete Women's Wardrobe";

  return (
    <section className="luxury-wardrobe-section" id={sectionId}>
      <div className="wardrobe-bg-pattern" />

      {/* Header */}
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
      </div>

      {loading ? (
        <div className="loader-wrap"><div className="loader" /></div>
      ) : (
        /* =========================================================
           ROYAL ALMARI (EXACT 3D CURVED STUDIO RACKS)
           ========================================================= */
        <div className="almari-cabinet-frame">
          <div
            className={`almari-showroom-stage ${activeDressKey ? 'has-active' : ''}`}
            onClick={() => {
              if (movedDist.current <= 10) setActiveDressKey(null);
            }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            <img
              src="/images/almari-boutique-bg.jpg?v=6"
              alt="Ronaq-e-Paikar Boutique Showroom"
              className="almari-showroom-bg"
              draggable={false}
            />

            {/* Interactive Center Female Model (Virtual Try-On) */}
            <div
              className={`almari-center-model ${selectedTryOn ? 'has-selection' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                if (selectedTryOn) {
                  handleNavigate(selectedTryOn.product, selectedTryOn.almariImg);
                }
              }}
              title={
                selectedTryOn
                  ? `${selectedTryOn.product.name} — Click to view details`
                  : 'Click any hanging dress to preview on model'
              }
            >
              <div className="almari-center-model-shadow" />
              <img
                key={selectedTryOn ? `${selectedTryOn.modelImg}-${selectedTryOn.product._id}` : 'default'}
                src={selectedTryOn ? selectedTryOn.modelImg : DEFAULT_CENTER_MODEL}
                alt={selectedTryOn ? selectedTryOn.product.name : 'Ronaq-e-Paikar Featured Model'}
                className="almari-center-model-img"
                style={{
                  filter: selectedTryOn?.modelFilter && selectedTryOn.modelFilter !== 'none'
                    ? `${selectedTryOn.modelFilter} drop-shadow(0 12px 24px rgba(45, 32, 18, 0.28))`
                    : 'drop-shadow(0 12px 24px rgba(45, 32, 18, 0.28))',
                }}
                draggable={false}
              />
              {selectedTryOn && (
                <button
                  type="button"
                  className="almari-center-model-pill"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNavigate(selectedTryOn.product, selectedTryOn.almariImg);
                  }}
                >
                  <span className="almari-front-pill-name">{selectedTryOn.product.name}</span>
                  {getProductPricing(selectedTryOn.product).currentPrice > 0 && (
                    <span className="almari-front-pill-price">
                      Rs. {getProductPricing(selectedTryOn.product).currentPrice.toLocaleString()}
                    </span>
                  )}
                  <FiArrowRight size={13} />
                </button>
              )}
            </div>
            {/* Navigation Brass Arrows */}
            <button
              className="wardrobe-nav-btn prev"
              onClick={(e) => {
                e.stopPropagation();
                stepRacks(-1);
              }}
              aria-label="Previous dresses"
            >
              <FiChevronLeft size={24} />
            </button>
            <button
              className="wardrobe-nav-btn next"
              onClick={(e) => {
                e.stopPropagation();
                stepRacks(1);
              }}
              aria-label="Next dresses"
            >
              <FiChevronRight size={24} />
            </button>

            {/* Left Curved Rack (7 Perspective Slots) */}
            {leftItems.map((product, idx) =>
              renderRackSlot({
                product,
                slot: LEFT_RACK_SLOTS[idx],
                dressKey: `left-${idx}-${product._id}`,
                idx,
                side: 'left',
                isFront: activeDressKey === `left-${idx}-${product._id}`,
                onClick: handleDressClick,
                onPointerEnter: handleDressPointerEnter,
                onNavigate: handleNavigate,
              })
            )}

            {/* Right Curved Rack (7 Perspective Slots) */}
            {rightItems.map((product, idx) =>
              renderRackSlot({
                product,
                slot: RIGHT_RACK_SLOTS[idx],
                dressKey: `right-${idx}-${product._id}`,
                idx,
                side: 'right',
                isFront: activeDressKey === `right-${idx}-${product._id}`,
                onClick: handleDressClick,
                onPointerEnter: handleDressPointerEnter,
                onNavigate: handleNavigate,
              })
            )}

            {/* Subtle Floor Hint */}
            <span className="almari-floor-hint">
              Click any dress to preview • Drag or use arrows to browse
            </span>
          </div>
        </div>
      )}

      {/* Bottom CTA Button */}
      <div className="wardrobe-cta-wrap">
        <Link to={finalCtaLink} className="wardrobe-cta-btn">
          <span>{finalCtaText}</span>
          <FiArrowRight size={16} />
        </Link>
      </div>
    </section>
  );
};

export default LuxuryWardrobe;
