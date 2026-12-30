import React, { useState, useRef, useMemo, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FiArrowRight,
  FiChevronLeft,
  FiChevronRight,
} from 'react-icons/fi';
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

// Exact 3D perspective coordinates along the 3-rack showroom brass rods (7 left + 3 center + 7 right)
const RACK_SLOTS = [
  // Left curved rack (7)
  { left: '4.5%',  top: '42.5%', height: '40.0%', width: '6.8%', zIndex: 14 },
  { left: '10.3%', top: '43.1%', height: '38.0%', width: '6.5%', zIndex: 13 },
  { left: '15.9%', top: '43.7%', height: '36.2%', width: '6.2%', zIndex: 12 },
  { left: '21.3%', top: '44.2%', height: '34.4%', width: '5.9%', zIndex: 11 },
  { left: '26.5%', top: '44.6%', height: '32.8%', width: '5.6%', zIndex: 10 },
  { left: '31.5%', top: '45.0%', height: '31.2%', width: '5.4%', zIndex: 9 },
  { left: '36.4%', top: '45.3%', height: '30.0%', width: '5.2%', zIndex: 8 },
  // Center rack (3)
  { left: '43.6%', top: '45.8%', height: '28.6%', width: '4.8%', zIndex: 7 },
  { left: '48.1%', top: '45.9%', height: '28.4%', width: '4.8%', zIndex: 6 },
  { left: '52.6%', top: '45.8%', height: '28.6%', width: '4.8%', zIndex: 7 },
  // Right curved rack (7)
  { left: '58.4%', top: '45.3%', height: '30.0%', width: '5.2%', zIndex: 8 },
  { left: '63.1%', top: '45.0%', height: '31.2%', width: '5.4%', zIndex: 9 },
  { left: '67.9%', top: '44.6%', height: '32.8%', width: '5.6%', zIndex: 10 },
  { left: '72.8%', top: '44.2%', height: '34.4%', width: '5.9%', zIndex: 11 },
  { left: '77.9%', top: '43.7%', height: '36.2%', width: '6.2%', zIndex: 12 },
  { left: '83.2%', top: '43.1%', height: '38.0%', width: '6.5%', zIndex: 13 },
  { left: '88.7%', top: '42.5%', height: '40.0%', width: '6.8%', zIndex: 14 },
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
  onPointerLeave,
}) => {
  const almariImg = product._almariImg || ALMARI_DRESS_CATALOG[0].almariImg;
  const swayVariant = `sway-var-${(idx % 5) + 1}`;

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
      onPointerLeave={(e) => onPointerLeave(dressKey, e)}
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
  const [rackOffset, setRackOffset] = useState(0);

  const isPointerDown = useRef(false);
  const startX = useRef(0);
  const movedDist = useRef(0);
  const lastPointerType = useRef('mouse');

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

  // Ensure at least 17 items for the full continuous curved rack
  const baseList = useMemo(() => {
    const source = filteredProducts.length > 0 ? filteredProducts : womenOnlyProducts;
    if (!source || source.length === 0) return [];
    let list = [...source];
    while (list.length < RACK_SLOTS.length) {
      list = [...list, ...source];
    }
    return list.map((item, idx) => {
      const entry = ALMARI_DRESS_CATALOG[idx % ALMARI_DRESS_CATALOG.length];
      return {
        ...item,
        _almariImg: entry.almariImg,
      };
    });
  }, [filteredProducts, womenOnlyProducts]);

  const rackItems = useMemo(() => {
    if (baseList.length === 0) return [];
    return RACK_SLOTS.map((_, i) => baseList[(rackOffset + i) % baseList.length]);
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
    lastPointerType.current = e.pointerType || 'mouse';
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
    if (lastPointerType.current === 'touch' && activeDressKey !== dressKey) {
      setActiveDressKey(dressKey);
      return;
    }
    handleNavigate(product, almariImg);
  };

  const handleDressPointerEnter = (dressKey, e) => {
    if (isPointerDown.current) return;
    if (e.pointerType === 'mouse') {
      setActiveDressKey(dressKey);
    }
  };

  const handleDressPointerLeave = (dressKey, e) => {
    if (isPointerDown.current) return;
    if (e.pointerType === 'mouse') {
      setActiveDressKey((prev) => (prev === dressKey ? null : prev));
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
              src="/images/almari-boutique-bg.jpg?v=10"
              alt="Ronaq-e-Paikar Boutique Showroom"
              className="almari-showroom-bg"
              draggable={false}
            />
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

            {/* Continuous Curved Rack (17 Perspective Slots) */}
            {rackItems.map((product, idx) =>
              renderRackSlot({
                product,
                slot: RACK_SLOTS[idx],
                dressKey: `rack-${idx}-${product._id}`,
                idx,
                side: 'rack',
                isFront: activeDressKey === `rack-${idx}-${product._id}`,
                onClick: handleDressClick,
                onPointerEnter: handleDressPointerEnter,
                onPointerLeave: handleDressPointerLeave,
              })
            )}

            {/* Subtle Floor Hint */}
            <span className="almari-floor-hint">
              Hover to preview • Click any dress to buy • Drag or use arrows to browse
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
