import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { FiChevronLeft, FiChevronRight, FiArrowRight } from 'react-icons/fi';
import './HeroCarousel.css';

const HERO_SLIDES = [
  {
    id: 'signature-collection',
    image: '/images/hero-slide-1.jpg',
    fallbackImage:
      'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=1600&q=85',
    eyebrow: 'NEW SEASON SHOWCASE',
    title: 'Ronaq-e-Pikar',
    titleAccent: 'Collection',
    subtitle:
      'Experience the pinnacle of Pakistani haute couture — where timeless heritage meets contemporary royal tailoring.',
    ctaText: 'Explore Collection',
    ctaLink: '/products?newArrival=true',
    secondaryText: "Women's Edit",
    secondaryLink: '/women',
    accentTint: 'rgba(9, 23, 46, 0.88)',
  },
  {
    id: 'wedding-formals',
    image: '/images/hero-slide-2.jpg',
    fallbackImage:
      'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=1600&q=85',
    eyebrow: 'LIMITED EDITION',
    title: 'Royal Wedding',
    titleAccent: 'Formals',
    subtitle:
      'Handcrafted zari, dabka & velvet ensembles tailored for unforgettable festive and bridal celebrations.',
    ctaText: 'Shop Wedding Edit',
    ctaLink: '/wedding-edit',
    secondaryText: 'Luxury Pret',
    secondaryLink: '/luxury',
    accentTint: 'rgba(9, 23, 46, 0.88)',
  },
  {
    id: 'mens-atelier',
    image: '/images/hero-slide-3.jpg',
    fallbackImage:
      'https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?w=1600&q=85',
    eyebrow: 'MENSWEAR ATELIER',
    title: 'Crafted For',
    titleAccent: 'Distinction',
    subtitle:
      'Breathable cotton lawn kurtas, silk blends, and sharp waistcoats designed for effortless elegance.',
    ctaText: "Shop Men's",
    ctaLink: '/men',
    secondaryText: 'View All',
    secondaryLink: '/products',
    accentTint: 'rgba(9, 23, 46, 0.90)',
  },
  {
    id: 'luxury-chiffon',
    image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1600&q=85',
    fallbackImage: '/images/hero-slide-1.jpg',
    eyebrow: 'LUXURY PRET',
    title: 'Timeless Grace',
    titleAccent: 'In Silk & Chiffon',
    subtitle:
      'Delicate handwork, flowing silhouettes, and signature navy-inspired elegance for evening soirées.',
    ctaText: 'Shop Luxury',
    ctaLink: '/luxury',
    secondaryText: "Women's Collection",
    secondaryLink: '/women',
    accentTint: 'rgba(9, 23, 46, 0.88)',
  },
  {
    id: 'festive-seasonal',
    image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=1600&q=85',
    fallbackImage: '/images/hero-slide-3.jpg',
    eyebrow: 'TAILORED FORMALS',
    title: 'Sharp Tailoring',
    titleAccent: 'Modern Heritage',
    subtitle:
      'Refined waistcoats, formal suiting, and classic eastern silhouettes crafted for distinction.',
    ctaText: "Shop Men's",
    ctaLink: '/men',
    secondaryText: 'New Arrivals',
    secondaryLink: '/products?newArrival=true',
    accentTint: 'rgba(9, 23, 46, 0.88)',
  },
  {
    id: 'atelier-boutique',
    image: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1600&q=85',
    fallbackImage: '/images/hero-slide-2.jpg',
    eyebrow: 'ATELIER SHOWCASE',
    title: 'Effortless',
    titleAccent: 'Everyday Couture',
    subtitle:
      'Curated stitched and unstitched ensembles crafted from breathable fabrics for every occasion.',
    ctaText: 'Shop All Arrivals',
    ctaLink: '/products',
    secondaryText: 'Wedding Edit',
    secondaryLink: '/wedding-edit',
    accentTint: 'rgba(9, 23, 46, 0.88)',
  },
];

const AUTOPLAY_INTERVAL = 5500;
const SWIPE_THRESHOLD = 48;

const HeroCarousel = () => {
  const slideCount = HERO_SLIDES.length;

  // Extended array: [lastClone, ...HERO_SLIDES, firstClone] for seamless infinite looping
  const extendedSlides = useMemo(
    () => [
      { ...HERO_SLIDES[slideCount - 1], _key: 'clone-last' },
      ...HERO_SLIDES.map((s) => ({ ...s, _key: s.id })),
      { ...HERO_SLIDES[0], _key: 'clone-first' },
    ],
    [slideCount]
  );

  // Start on index 1 (first real slide)
  const [trackIndex, setTrackIndex] = useState(1);
  const [enableTransition, setEnableTransition] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const pointerStartX = useRef(0);
  const pointerActive = useRef(false);
  const trackRef = useRef(null);

  const activeDotIndex = ((trackIndex - 1) % slideCount + slideCount) % slideCount;

  const snapSilently = useCallback((targetTrackIndex, thenMoveTo) => {
    setEnableTransition(false);
    setTrackIndex(targetTrackIndex);
    if (thenMoveTo !== undefined) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setEnableTransition(true);
          setTrackIndex(thenMoveTo);
        });
      });
    } else {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setEnableTransition(true);
        });
      });
    }
  }, []);

  const goToSlide = useCallback((realIndex) => {
    setEnableTransition(true);
    setTrackIndex(realIndex + 1);
  }, []);

  const goNext = useCallback(() => {
    if (trackIndex >= slideCount + 1) {
      snapSilently(1, 2);
      return;
    }
    setEnableTransition(true);
    setTrackIndex((prev) => prev + 1);
  }, [trackIndex, slideCount, snapSilently]);

  const goPrev = useCallback(() => {
    if (trackIndex <= 0) {
      snapSilently(slideCount, slideCount - 1);
      return;
    }
    setEnableTransition(true);
    setTrackIndex((prev) => prev - 1);
  }, [trackIndex, slideCount, snapSilently]);

  // Seamlessly jump from cloned edge slide back to its matching real slide after animation
  const handleTrackTransitionEnd = (e) => {
    if (e.target !== trackRef.current) return;
    if (trackIndex === 0) {
      snapSilently(slideCount);
    } else if (trackIndex === slideCount + 1) {
      snapSilently(1);
    }
  };

  // Auto-advance slides in an infinite loop
  useEffect(() => {
    if (isPaused || isDragging) return undefined;
    const timer = setInterval(goNext, AUTOPLAY_INTERVAL);
    return () => clearInterval(timer);
  }, [goNext, isPaused, isDragging]);

  // Pointer / touch swipe handlers for left-right sliding
  const handlePointerDown = (e) => {
    if (e.target.closest('a, button')) return;
    pointerActive.current = true;
    pointerStartX.current = e.clientX;
    setIsDragging(true);
    setDragOffset(0);
  };

  const handlePointerMove = (e) => {
    if (!pointerActive.current) return;
    const delta = e.clientX - pointerStartX.current;
    setDragOffset(delta);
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

  return (
    <section className="hero-carousel-outer" aria-label="Featured Collections">
      <div
        className={`hero-carousel-frame ${isDragging ? 'is-dragging' : ''}`}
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
        {/* Infinite Loop Sliding Track */}
        <div
          ref={trackRef}
          className="hero-carousel-track"
          onTransitionEnd={handleTrackTransitionEnd}
          style={{
            transform: `translate3d(calc(-${trackIndex * 100}% + ${dragOffset}px), 0, 0)`,
            transition:
              isDragging || !enableTransition
                ? 'none'
                : 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {extendedSlides.map((slide, idx) => (
            <div
              key={slide._key}
              className={`hero-slide ${idx === trackIndex ? 'is-active' : ''}`}
              aria-hidden={idx !== trackIndex}
            >
              <img
                src={slide.image}
                alt={`${slide.title} ${slide.titleAccent}`}
                className="hero-slide-img"
                draggable={false}
                onError={(e) => {
                  if (e.currentTarget.src !== slide.fallbackImage) {
                    e.currentTarget.src = slide.fallbackImage;
                  }
                }}
              />

              {/* Editorial Gradient Scrim (navy left for text, open right for models) */}
              <div
                className="hero-slide-overlay"
                style={{
                  background: `linear-gradient(95deg, ${slide.accentTint} 0%, rgba(15, 35, 66, 0.56) 44%, rgba(15, 35, 66, 0.1) 78%, rgba(15, 35, 66, 0.2) 100%)`,
                }}
              />

              {/* Slide Content */}
              <div className="hero-slide-content">
                <div className="hero-slide-eyebrow">
                  <span className="hero-eyebrow-dot">✦</span>
                  <span>{slide.eyebrow}</span>
                </div>

                <h1 className="hero-slide-title">
                  {slide.title}{' '}
                  <span className="hero-slide-title-accent">{slide.titleAccent}</span>
                </h1>

                <p className="hero-slide-subtitle">{slide.subtitle}</p>

                <div className="hero-slide-actions">
                  <Link to={slide.ctaLink} className="hero-slide-btn hero-slide-btn-primary">
                    <span>{slide.ctaText}</span>
                    <FiArrowRight size={16} />
                  </Link>
                  <Link to={slide.secondaryLink} className="hero-slide-btn hero-slide-btn-outline">
                    <span>{slide.secondaryText}</span>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Left / Right Circular Navigation Arrows */}
        <button
          type="button"
          className="hero-nav-arrow hero-nav-prev"
          onClick={goPrev}
          aria-label="Previous slide"
        >
          <FiChevronLeft size={20} />
        </button>

        <button
          type="button"
          className="hero-nav-arrow hero-nav-next"
          onClick={goNext}
          aria-label="Next slide"
        >
          <FiChevronRight size={20} />
        </button>

        {/* Bottom Center Pill Pagination Dots */}
        <div className="hero-pagination" role="tablist" aria-label="Slide selector">
          {HERO_SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={idx === activeDotIndex}
              aria-label={`Go to slide ${idx + 1}: ${slide.title} ${slide.titleAccent}`}
              className={`hero-dot ${idx === activeDotIndex ? 'is-active' : ''}`}
              onClick={() => goToSlide(idx)}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default HeroCarousel;
