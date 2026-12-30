import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import './HeroCarousel.css';

const MODEL_SHOWCASE = [
  {
    id: 'royal-bridal',
    image: '/images/runway-model-1.png',
    tag: 'Wedding Edit',
    title: 'Royal Bridal Crimson',
    link: '/wedding-edit',
  },
  {
    id: 'ivory-gharara',
    image: '/images/runway-model-2.png',
    tag: 'Luxury Formal',
    title: 'Ivory Champagne Gharara',
    link: '/luxury',
  },
  {
    id: 'emerald-banarsi',
    image: '/images/runway-model-3.png',
    tag: 'Festive Pret',
    title: 'Emerald Banarsi Couture',
    link: '/women',
  },
  {
    id: 'rose-peshwas',
    image: '/images/runway-model-4.png',
    tag: 'Evening Couture',
    title: 'Rose Zari Peshwas',
    link: '/luxury',
  },
  {
    id: 'black-velvet',
    image: '/images/runway-model-5.png',
    tag: 'Winter Velvet',
    title: 'Jet Black Tilla Velvet',
    link: '/women',
  },
  {
    id: 'midnight-sapphire',
    image: '/images/runway-model-6.png',
    tag: 'New Arrivals',
    title: 'Midnight Sapphire Suit',
    link: '/products?newArrival=true',
  },
  {
    id: 'maroon-formal',
    image: '/images/runway-model-7.png',
    tag: 'Signature Pret',
    title: 'Maroon Zari Ensemble',
    link: '/women',
  },
];

const AUTOPLAY_INTERVAL = 5000;
const SWIPE_THRESHOLD = 36;
const STEP_CASCADE_MS = 185;

const HeroCarousel = () => {
  const navigate = useNavigate();
  const count = MODEL_SHOWCASE.length;
  const half = Math.floor(count / 2);

  // Unbounded virtual index allows deterministic cycle keys so off-stage wraps snap invisibly
  const [nav, setNav] = useState({ index: 0, target: 0 });
  const [isPaused, setIsPaused] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [frameSize, setFrameSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: 720,
    isMobile: typeof window !== 'undefined' ? window.innerWidth <= 768 : false,
  });

  const frameRef = useRef(null);
  const pointerStartX = useRef(0);
  const pointerActive = useRef(false);
  const movedDist = useRef(0);

  const { index: virtualIndex, target: targetIndex } = nav;
  const activeIndex = ((virtualIndex % count) + count) % count;

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return undefined;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setFrameSize({
          width: rect.width,
          height: rect.height,
          isMobile: window.innerWidth <= 768,
        });
      }
    };

    updateSize();
    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateSize) : null;
    if (observer) observer.observe(el);
    window.addEventListener('resize', updateSize);

    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener('resize', updateSize);
    };
  }, []);

  const stepToTarget = useCallback((nextTarget) => {
    setNav((prev) => ({
      target: nextTarget,
      index:
        prev.index === nextTarget
          ? prev.index
          : prev.index + Math.sign(nextTarget - prev.index),
    }));
  }, []);

  const goNext = useCallback(() => {
    setNav((prev) => ({
      index: prev.index + 1,
      target: prev.index + 1,
    }));
  }, []);

  const goPrev = useCallback(() => {
    setNav((prev) => ({
      index: prev.index - 1,
      target: prev.index - 1,
    }));
  }, []);

  // Cascade multi-step jumps (e.g. clicking dot or outer model) one slot at a time
  useEffect(() => {
    if (virtualIndex === targetIndex) return undefined;
    const timer = setTimeout(() => {
      setNav((prev) => {
        if (prev.index === prev.target) return prev;
        return {
          ...prev,
          index: prev.index + Math.sign(prev.target - prev.index),
        };
      });
    }, STEP_CASCADE_MS);
    return () => clearTimeout(timer);
  }, [virtualIndex, targetIndex]);

  useEffect(() => {
    if (isPaused || isDragging || virtualIndex !== targetIndex) return undefined;
    const timer = setInterval(goNext, AUTOPLAY_INTERVAL);
    return () => clearInterval(timer);
  }, [goNext, isPaused, isDragging, virtualIndex, targetIndex]);

  const handlePointerDown = (e) => {
    if (e.target.closest('a, button')) return;
    pointerActive.current = true;
    movedDist.current = 0;
    pointerStartX.current = e.clientX;
    setIsDragging(true);
    setDragOffset(0);
  };

  const handlePointerMove = (e) => {
    if (!pointerActive.current) return;
    const delta = e.clientX - pointerStartX.current;
    movedDist.current = Math.abs(delta);
    const clamped = Math.max(-140, Math.min(140, delta));
    setDragOffset(clamped);
  };

  const finishDrag = () => {
    if (!pointerActive.current) return;
    pointerActive.current = false;
    setIsDragging(false);

    if (dragOffset <= -SWIPE_THRESHOLD) {
      goNext();
    } else if (dragOffset >= SWIPE_THRESHOLD) {
      goPrev();
    }
    setDragOffset(0);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    }
  };

  const scrollToStudio = useCallback((sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleModelClick = (offset, item) => {
    if (movedDist.current > 8) return;
    if (offset !== 0) {
      stepToTarget(virtualIndex + offset);
    } else {
      navigate(item.link);
    }
  };

  const { width: frameWidth, height: frameHeight, isMobile } = frameSize;
  const imgAspect = 1640 / 756;
  const frameAspect = frameWidth / Math.max(1, frameHeight);
  const bgWidth = frameAspect >= imgAspect ? frameWidth : frameHeight * imgAspect;
  const bgHeight = frameAspect >= imgAspect ? frameWidth / imgAspect : frameHeight;
  // Matches CSS object-position: center 14% so starry ceiling stays visible and center head stays below CLOTHING
  const cropTop = (bgHeight - frameHeight) * 0.14;
  const boardBottomFromBottom = frameHeight - (bgHeight * 0.344 - cropTop);
  const baseBottom = isMobile ? 8 : 5;
  const slotHeight = Math.max(280, Math.round(boardBottomFromBottom - baseBottom - (isMobile ? 4 : 6)));

  // Position middle pair near fluted columns, outer pair at doorway thresholds, and wing dead-center inside the open side rooms
  const innerX = isMobile ? frameWidth * 0.26 : bgWidth * 0.195;
  const outerX = isMobile ? frameWidth * 0.44 : bgWidth * 0.312;
  const wingX = isMobile ? frameWidth * 0.52 : bgWidth * 0.344;

  const innerLiftY = isMobile ? -26 : -Math.round(frameHeight * 0.062);
  const outerLiftY = isMobile ? -54 : -Math.round(frameHeight * 0.135);
  const wingLiftY = isMobile ? -72 : -Math.round(frameHeight * 0.185);

  return (
    <section className="hero-carousel-outer" aria-label="Ronaq-e-Paikar Modeling Room">
      <div
        ref={frameRef}
        className={`hero-carousel-frame modeling-room-frame ${isDragging ? 'is-dragging' : ''}`}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => {
          setIsPaused(false);
          finishDrag();
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
      >
        {/* Fixed Modern 21:9 Curved Fluted Studio with Starry Dome Ceiling, Open Side Doorways & Backlit Wall Text */}
        <img
          src="/images/modeling-room-paikar-plants.jpg?v=2"
          alt="Ronaq-e-Paikar Clothing Modeling Room"
          className="modeling-room-bg"
          draggable={false}
        />
        <div className="modeling-room-vignette" />
        <div className="modeling-room-spotlight" />

        {/* Top-Right Arched Ivory-Gold Studio Medallions (New Arrivals & Most Trending) */}
        <div
          className="hero-studio-shortcuts"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="hero-shortcut-btn is-new-arrivals"
            onClick={() => scrollToStudio('new-arrivals')}
            aria-label="Scroll to New Arrivals Studio"
          >
            <span className="hero-shortcut-icon" aria-hidden="true">
              <svg viewBox="0 0 28 28" fill="none" className="hero-shortcut-svg">
                <path
                  d="M14 4L16.2 11.8L24 14L16.2 16.2L14 24L11.8 16.2L4 14L11.8 11.8L14 4Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <circle cx="21.5" cy="6.5" r="1.2" fill="currentColor" />
                <circle cx="6.5" cy="21.5" r="1" fill="currentColor" />
              </svg>
            </span>
            <span className="hero-shortcut-label">New Arrivals</span>
          </button>

          <button
            type="button"
            className="hero-shortcut-btn is-most-trending"
            onClick={() => scrollToStudio('most-trending')}
            aria-label="Scroll to Most Trending Studio"
          >
            <span className="hero-shortcut-icon" aria-hidden="true">
              <svg viewBox="0 0 28 28" fill="none" className="hero-shortcut-svg">
                <path
                  d="M5 20L7.5 10L12 14.5L14 7L16 14.5L20.5 10L23 20H5Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <path
                  d="M6.5 23H21.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span className="hero-shortcut-label">Most Trending</span>
          </button>
        </div>

        {/* 3D Depth Stage of Standing Female Models */}
        <div className="modeling-stage">
          {MODEL_SHOWCASE.map((model, idx) => {
            let offset = idx - activeIndex;
            if (offset > half) offset -= count;
            if (offset < -half) offset += count;

            const cycle = Math.round((virtualIndex + offset - idx) / count);
            const absOff = Math.abs(offset);
            const dir = Math.sign(offset);
            const isCenter = offset === 0;
            const isHiddenWing = absOff >= 3;

            const baseX =
              absOff === 0
                ? 0
                : absOff === 1
                  ? dir * innerX
                  : absOff === 2
                    ? dir * outerX
                    : dir * wingX;

            const dragFactor = isHiddenWing ? 0.18 : absOff === 2 ? 0.35 : 0.55;
            const translateX = baseX + dragOffset * dragFactor;

            const scale = isMobile
              ? absOff === 0
                ? 1.04
                : absOff === 1
                  ? 0.74
                  : absOff === 2
                    ? 0.54
                    : 0.38
              : absOff === 0
                ? 1.05
                : absOff === 1
                  ? 0.78
                  : absOff === 2
                    ? 0.58
                    : 0.38;

            const liftY =
              absOff === 0
                ? 0
                : absOff === 1
                  ? innerLiftY
                  : absOff === 2
                    ? outerLiftY
                    : wingLiftY;

            const yawDeg = isMobile ? offset * -3.5 : offset * -5;
            const brightness =
              absOff === 0 ? 1.02 : absOff === 1 ? 0.96 : absOff === 2 ? 0.9 : 0.8;
            const opacity =
              absOff === 0 ? 1 : absOff === 1 ? 0.98 : absOff === 2 ? 0.95 : 0;
            const zIndex = 20 - absOff * 4;

            return (
              <div
                key={`${model.id}-${cycle}`}
                className={`runway-model-slot ${isCenter ? 'is-center' : ''} ${isHiddenWing ? 'is-wing' : ''
                  }`}
                style={{
                  bottom: `${baseBottom}px`,
                  height: `${slotHeight}px`,
                  transform: `translate3d(${translateX.toFixed(1)}px, ${liftY.toFixed(1)}px, 0) rotateY(${yawDeg.toFixed(1)}deg) scale(${scale})`,
                  zIndex,
                  opacity,
                  filter: `brightness(${brightness})`,
                  transition: isDragging
                    ? 'opacity 0.35s ease, filter 0.35s ease'
                    : 'transform 0.85s cubic-bezier(0.28, 0.08, 0.22, 1), opacity 0.68s ease-in-out, filter 0.68s ease',
                }}
                onClick={() => handleModelClick(offset, model)}
                role="button"
                tabIndex={isHiddenWing ? -1 : 0}
                aria-label={`${model.title} — ${isCenter ? 'Shop collection' : 'Bring to center'}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleModelClick(offset, model);
                  }
                }}
              >
                <div className="runway-model-figure">
                  <div className="runway-floor-shadow" />
                  <div className="runway-contact-shadow" />
                  <img
                    src={model.image}
                    alt={model.title}
                    className="runway-model-img"
                    loading="eager"
                    decoding="async"
                    draggable={false}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Left / Right Navigation Arrows */}
        <button
          type="button"
          className="hero-nav-arrow hero-nav-prev"
          onClick={goPrev}
          aria-label="Previous model"
        >
          <FiChevronLeft size={20} />
        </button>

        <button
          type="button"
          className="hero-nav-arrow hero-nav-next"
          onClick={goNext}
          aria-label="Next model"
        >
          <FiChevronRight size={20} />
        </button>
      </div>
    </section>
  );
};

export default HeroCarousel;
