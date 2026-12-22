import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { FiPlay, FiPause, FiVolume2, FiVolumeX, FiArrowRight } from 'react-icons/fi';
import './HeroVideo.css';

// ============================================================================
// 🎬 VIDEO SOURCE CONFIGURATION:
// Ap baad me video change krna chahein to:
// 1. Apni video file 'frontend/public/videos/hero-fashion.mp4' me replace kr skte hain
// 2. Ya yahan VIDEO_SRC me koi b video URL / path de skte hain.
// ============================================================================
const VIDEO_SRC = '/videos/hero-fashion.mp4';
const FALLBACK_VIDEO_SRC = 'https://cdn.pixabay.com/video/2021/09/04/87554-601149870_large.mp4';

const HeroVideo = () => {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    const nextMuted = !isMuted;
    videoRef.current.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  return (
    <section className="hero-video-section">
      {/* Background Video */}
      <video
        key={VIDEO_SRC}
        ref={videoRef}
        className="hero-video-element"
        src={VIDEO_SRC}
        autoPlay
        muted
        loop
        playsInline
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      >
        <source src={VIDEO_SRC} type="video/mp4" />
        <source src={FALLBACK_VIDEO_SRC} type="video/mp4" />
        Your browser does not support the video tag.
      </video>

      {/* Dark Luxury Gradient Overlay */}
      <div className="hero-video-overlay" />

      {/* Ambient Glow */}
      <div className="hero-video-ambient" />

      {/* Hero Content Overlay */}
      <div className="hero-video-content-wrapper">
        <div className="hero-video-badge">
          <span className="badge-sparkle">✦</span>
          <span>New Season Showcase</span>
          <span className="badge-sparkle">✦</span>
        </div>

        <h1 className="hero-video-title">
          Ronaq-e-Paikar <span className="hero-title-accent">Collection</span>
        </h1>

        <p className="hero-video-subtitle">
          Experience the pinnacle of Pakistani haute couture — where timeless tradition meets contemporary luxury.
        </p>

        <div className="hero-video-cta-group">
          <Link to="/women" className="hero-btn hero-btn-primary">
            <span>Women's Collection</span>
            <FiArrowRight />
          </Link>
          <Link to="/luxury" className="hero-btn hero-btn-secondary">
            <span>Luxury Collection</span>
            <FiArrowRight />
          </Link>
        </div>
      </div>

      {/* Floating Video Quick Controls (Play/Pause & Mute/Unmute) */}
      <div className="hero-video-controls">
        <button
          onClick={togglePlay}
          className="hero-video-ctrl-btn"
          title={isPlaying ? 'Pause Video' : 'Play Video'}
          aria-label={isPlaying ? 'Pause Video' : 'Play Video'}
        >
          {isPlaying ? <FiPause size={18} /> : <FiPlay size={18} />}
        </button>
        <button
          onClick={toggleMute}
          className="hero-video-ctrl-btn"
          title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
          aria-label={isMuted ? 'Unmute Sound' : 'Mute Sound'}
        >
          {isMuted ? <FiVolumeX size={18} /> : <FiVolume2 size={18} />}
        </button>
      </div>

      {/* Bottom Subtle Indicator Bar */}
      <div className="hero-video-bottom-accent" />
    </section>
  );
};

export default HeroVideo;
