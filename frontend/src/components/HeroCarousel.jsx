import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiChevronLeft, FiChevronRight, FiArrowRight } from 'react-icons/fi';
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

const HeroCarousel = () => {
  const navigate = useNavigate();
  const count = MODEL_SHOWCASE.length;
  const half = Math.floor(count / 2);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [viewportWidth, setViewportWidth] = useState(
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );

  const pointerStartX = useRef(0);
  const pointerActive = useRef(false);
  const movedDist = useRef(0);

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % count);
  }, [count]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  useEffect(() => {
    if (isPaused || isDragging) return undefined;
    const timer = setInterval(goNext, AUTOPLAY_INTERVAL);
    return () => clearInterval(timer);
  }, [goNext, isPaused, isDragging]);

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

  const handleModelClick = (idx, offset, item) => {
    if (movedDist.current > 8) return;
    if (offset !== 0) {
      setActiveIndex(idx);
    } else {
      navigate(item.link);
    }
  };

  const isMobile = viewportWidth <= 768;
  const xStep = isMobile
    ? Math.min(130, Math.max(92, Math.round(viewportWidth * 0.25)))
    : Math.min(235, Math.max(150, Math.round(viewportWidth * 0.165)));

  const activeModel = MODEL_SHOWCASE[activeIndex];

  return (
    <section className="hero-carousel-outer" aria-label="Ronaq-e-Pikar Modeling Room">
      <div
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
        {/* Fixed Luxury Modeling Room Background */}
        <img
          src="/images/modeling-room-bg.jpg"
          alt="Ronaq-e-Pikar Modeling Room"
          className="modeling-room-bg"
          draggable={false}
        />
        <div className="modeling-room-vignette" />
        <div className="modeling-room-spotlight" />

        {/* Top Editorial Title */}
        <div className="modeling-room-header">
          <div className="hero-slide-eyebrow">
            <span className="hero-eyebrow-dot">✦</span>
            <span>RONAQ-E-PIKAR ATELIER</span>
          </div>
          <h1 className="modeling-room-heading">
            Women&apos;s <span>Couture Runway</span>
          </h1>
        </div>

        {/* 3D Depth Stage of Standing Female Models */}
        <div className="modeling-stage">
          {MODEL_SHOWCASE.map((model, idx) => {
            let offset = idx - activeIndex;
            if (offset > half) offset -= count;
            if (offset < -half) offset += count;

            const absOff = Math.abs(offset);
            const isCenter = offset === 0;
            const isHiddenWing = absOff >= 3;

            const scale =
              offset === 0 ? 1 : absOff === 1 ? 0.72 : absOff === 2 ? 0.52 : 0.38;
            const liftY = isMobile
              ? offset === 0
                ? 0
                : absOff === 1
                ? -22
                : absOff === 2
                ? -42
                : -56
              : offset === 0
              ? 0
              : absOff === 1
              ? -32
              : absOff === 2
              ? -60
              : -80;

            const translateX = offset * xStep + dragOffset * 0.55;
            const brightness =
              offset === 0 ? 1.04 : absOff === 1 ? 0.84 : absOff === 2 ? 0.66 : 0.45;
            const opacity =
              offset === 0 ? 1 : absOff === 1 ? 0.95 : absOff === 2 ? 0.8 : 0;
            const zIndex = 20 - absOff * 4;

            return (
              <div
                key={model.id}
                className={`runway-model-slot ${isCenter ? 'is-center' : ''} ${
                  isHiddenWing ? 'is-wing' : ''
                }`}
                style={{
                  transform: `translate3d(${translateX.toFixed(1)}px, ${liftY}px, 0) scale(${scale})`,
                  zIndex,
                  opacity,
                  filter: `brightness(${brightness})`,
                  transition: isDragging
                    ? 'opacity 0.35s ease, filter 0.35s ease'
                    : 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.5s ease, filter 0.5s ease',
                }}
                onClick={() => handleModelClick(idx, offset, model)}
                role="button"
                tabIndex={isHiddenWing ? -1 : 0}
                aria-label={`${model.title} — ${isCenter ? 'Shop collection' : 'Bring to center'}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleModelClick(idx, offset, model);
                  }
                }}
              >
                <div className="runway-model-figure">
                  <img
                    src={model.image}
                    alt={model.title}
                    className="runway-model-img"
                    draggable={false}
                  />
                  <div className="runway-floor-shadow" />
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

        {/* Bottom Spotlight Bar: Active Model Info + CTA + Pagination Dots */}
        <div className="modeling-bottom-bar">
          <div className="modeling-active-meta">
            <span className="modeling-active-tag">{activeModel.tag}</span>
            <span className="modeling-active-title">{activeModel.title}</span>
          </div>

          <div className="modeling-bottom-controls">
            <div className="hero-pagination" role="tablist" aria-label="Model selector">
              {MODEL_SHOWCASE.map((m, idx) => (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex}
                  aria-label={`Select ${m.title}`}
                  className={`hero-dot ${idx === activeIndex ? 'is-active' : ''}`}
                  onClick={() => setActiveIndex(idx)}
                />
              ))}
            </div>

            <Link to={activeModel.link} className="hero-slide-btn hero-slide-btn-primary modeling-cta-btn">
              <span>Explore Look</span>
              <FiArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroCarousel;
