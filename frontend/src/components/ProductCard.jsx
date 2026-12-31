import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../store/cartSlice';
import { setCredentials } from '../store/authSlice';
import { FiHeart, FiX } from 'react-icons/fi';
import { AiFillStar } from 'react-icons/ai';
import toast from 'react-hot-toast';
import API from '../api/axios';
import { getProductImage, getCardImage } from '../utils/imageHelper';
import { getProductPricing } from '../utils/priceHelper';
import './ProductCard.css';

const COLOR_MAP = {
  'Navy Blue': '#1a2744', 'White': '#ffffff', 'Beige': '#c8ad8f',
  'Black': '#111111', 'Maroon': '#800000', 'Olive': '#708238',
  'Dark Blue': '#003087', 'Charcoal': '#36454f', 'Sky Blue': '#87ceeb',
  'Mint': '#3eb489', 'Cream': '#fffdd0', 'Off White': '#faf9f6',
  'Pink': '#ffc0cb', 'Lilac': '#c8a2c8', 'Yellow Mustard': '#e1ad21',
  'Coral': '#ff7f50', 'Powder Blue': '#b0e0e6', 'Blush Pink': '#ffb6c1',
  'Mauve': '#e0b0ff', 'Wine Red': '#722f37', 'Emerald': '#50c878',
  'Royal Blue': '#4169e1', 'Dusty Rose': '#dcae96', 'Ivory': '#fffff0',
  'Sage Green': '#b2ac88', 'Gold': '#d4af37', 'Camel': '#c19a6b',
  'Deep Red': '#8b0000', 'Teal': '#008080', 'Burgundy': '#800020',
  'Forest Green': '#228b22',
};

const ProductCard = ({ product, cardIndex }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { userInfo } = useSelector((state) => state.auth);

  const [selectedColor, setSelectedColor] = useState(product.colors?.[0] || '');
  const [giftOpen, setGiftOpen] = useState(false);
  const wishlisted = Boolean(
    userInfo?.wishlist?.some((id) => id === product._id || id?._id === product._id)
  );

  const cardImage = getCardImage(product, cardIndex);
  const detailUrl =
    typeof cardIndex === 'number'
      ? `/product/${product._id}?v=${cardIndex}`
      : `/product/${product._id}`;

  const handleBuyNow = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const size = product.sizes?.[0] || 'M';
    const color = selectedColor || product.colors?.[0] || '';
    dispatch(addToCart({ ...product, qty: 1, size, color, selectedImage: cardImage }));
    window.dispatchEvent(new Event('open-cart'));
    toast.success(`${product.name} added to cart!`, {
      style: { background: '#111827', color: '#ffffff' },
      iconTheme: { primary: '#c9a84c', secondary: '#111827' },
    });
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!userInfo) {
      toast.error('Please login to add to wishlist');
      navigate('/login');
      return;
    }
    try {
      const { data } = await API.put(`/users/wishlist/${product._id}`);
      const nextState = !wishlisted;
      dispatch(setCredentials({ ...userInfo, wishlist: data.wishlist }));
      toast.success(nextState ? 'Added to wishlist!' : 'Removed from wishlist');
    } catch {
      toast.error('Something went wrong');
    }
  };

  const { currentPrice, originalPrice, discountPercent } = getProductPricing(product);

  const isLowStock = product.countInStock > 0 && product.countInStock <= 5;

  const subtitleText = isLowStock
    ? 'LOW STOCK'
    : [product.fabric, product.subCategory].filter(Boolean).join(' | ') || product.category;

  const ratingValue = product.rating ? Number(product.rating).toFixed(1) : null;
  const visibleColors = product.colors?.slice(0, 3) || [];
  const extraColorsCount = (product.colors?.length || 0) - visibleColors.length;

  return (
    <Link
      to={detailUrl}
      state={{ cardImage, cardIndex }}
      className={`zc-product-card ${giftOpen ? 'is-gift-open' : ''}`}
    >
      {/* Top Framed Image Box */}
      <div className="zc-img-box">
        <button
          type="button"
          className="zc-gift-trigger"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setGiftOpen(true);
          }}
          title="Tap to open your free gift!"
          aria-label="Open complimentary gift"
        >
          <svg viewBox="0 0 36 36" fill="none" className="zc-gift-box-svg" aria-hidden="true">
            <defs>
              <linearGradient id="giftNavyBody" x1="6" y1="15" x2="30" y2="31" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#1e3a6e" />
                <stop offset="52%" stopColor="#0f2342" />
                <stop offset="100%" stopColor="#081326" />
              </linearGradient>
              <linearGradient id="giftNavyLid" x1="4" y1="10.5" x2="32" y2="16.5" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#284c8a" />
                <stop offset="50%" stopColor="#152e56" />
                <stop offset="100%" stopColor="#0b1c38" />
              </linearGradient>
              <linearGradient id="giftWhiteRibbon" x1="15" y1="5" x2="21" y2="31" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="55%" stopColor="#f1f5f9" />
                <stop offset="100%" stopColor="#cbd5e1" />
              </linearGradient>
              <linearGradient id="giftWhiteHoriz" x1="6" y1="21" x2="30" y2="24.5" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#e2e8f0" />
                <stop offset="50%" stopColor="#ffffff" />
                <stop offset="100%" stopColor="#cbd5e1" />
              </linearGradient>
            </defs>
            {/* Soft navy shadow */}
            <ellipse cx="18" cy="32.2" rx="10" ry="1.8" fill="rgba(15,35,66,0.22)" />
            {/* Small navy star accents */}
            <path d="M8.5 7.2L9.1 8.6L10.5 9.2L9.1 9.8L8.5 11.2L7.9 9.8L6.5 9.2L7.9 8.6L8.5 7.2Z" fill="#1e3a6e" opacity="0.65" />
            <path d="M27.6 6.8L28.1 7.9L29.2 8.4L28.1 8.9L27.6 10L27.1 8.9L26 8.4L27.1 7.9L27.6 6.8Z" fill="#0f2342" opacity="0.5" />
            {/* Navy box body */}
            <rect x="6" y="15.2" width="24" height="15.6" rx="3" fill="url(#giftNavyBody)" />
            {/* Subtle left highlight on navy body */}
            <rect x="7.5" y="16.4" width="2.2" height="13" rx="1" fill="#ffffff" opacity="0.12" />
            {/* Horizontal white satin ribbon */}
            <rect x="6" y="21.2" width="24" height="3.2" fill="url(#giftWhiteHoriz)" />
            {/* Lid underside shadow */}
            <rect x="6" y="15.6" width="24" height="1.4" fill="rgba(2,8,23,0.45)" />
            {/* Navy box lid */}
            <rect x="4.5" y="10.8" width="27" height="5.4" rx="2" fill="url(#giftNavyLid)" />
            {/* Vertical white satin ribbon */}
            <rect x="16" y="10.8" width="4" height="20" rx="0.5" fill="url(#giftWhiteRibbon)" />
            {/* Center satin gloss */}
            <rect x="17.3" y="10.8" width="1.1" height="20" fill="#ffffff" opacity="0.9" />
            {/* Crisp white & navy double-loop bow */}
            <path
              d="M18 11.2C12.8 11.2 9.4 8.6 10.3 5.8C11.1 3.4 15.2 5.2 18 11.2Z"
              fill="#0f2342"
              stroke="#ffffff"
              strokeWidth="1.05"
            />
            <path
              d="M18 11.2C23.2 11.2 26.6 8.6 25.7 5.8C24.9 3.4 20.8 5.2 18 11.2Z"
              fill="#0f2342"
              stroke="#ffffff"
              strokeWidth="1.05"
            />
            {/* Bow inner white ribbon highlights */}
            <path d="M16 9.8C13.6 9.2 11.9 7.8 12.3 6.6" stroke="#ffffff" strokeWidth="0.7" strokeLinecap="round" opacity="0.8" />
            <path d="M20 9.8C22.4 9.2 24.1 7.8 23.7 6.6" stroke="#ffffff" strokeWidth="0.7" strokeLinecap="round" opacity="0.8" />
            {/* Center knot */}
            <circle cx="18" cy="10.9" r="2.3" fill="#ffffff" stroke="#0f2342" strokeWidth="0.9" />
            <circle cx="18" cy="10.9" r="0.9" fill="#0f2342" />
          </svg>
        </button>

        <button
          type="button"
          className={`zc-wishlist-btn ${wishlisted ? 'is-active' : ''}`}
          onClick={handleWishlist}
          title={wishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
          aria-label="Wishlist"
        >
          <FiHeart size={15} fill={wishlisted ? 'currentColor' : 'none'} />
        </button>

        <img
          src={cardImage}
          alt={product.name}
          className="zc-card-img"
          onError={(e) => {
            e.currentTarget.src = getProductImage(product, 1);
          }}
          loading="lazy"
        />
      </div>

      {/* Bottom Info Body */}
      <div className="zc-card-body">
        {/* Row 1: Title + Discount % */}
        <div className="zc-row-top">
          <div className="zc-title" title={product.name}>
            {product.name}
          </div>
          {discountPercent > 0 && (
            <span className="zc-discount-tag">{discountPercent}% OFF</span>
          )}
        </div>

        {/* Row 2: Subtitle / Fabric / Low Stock */}
        <div className={`zc-subtitle ${isLowStock ? 'is-low-stock' : ''}`}>
          {subtitleText}
        </div>

        {/* Row 3: Color Swatches + Single Star Rating */}
        <div className="zc-row-meta">
          <div className="zc-swatches">
            {visibleColors.map((color) => {
              const hex = COLOR_MAP[color] || '#9ca3af';
              const isSelected = (selectedColor || visibleColors[0]) === color;
              const isLight = ['#ffffff', '#faf9f6', '#fffdd0', '#fffff0'].includes(
                hex.toLowerCase()
              );
              return (
                <button
                  key={color}
                  type="button"
                  className={`zc-swatch-dot ${isSelected ? 'is-selected' : ''} ${
                    isLight ? 'is-light' : ''
                  }`}
                  style={{ backgroundColor: hex }}
                  title={color}
                  aria-label={`Select color ${color}`}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setSelectedColor(color);
                  }}
                />
              );
            })}
            {extraColorsCount > 0 && (
              <span className="zc-swatch-more">+{extraColorsCount}</span>
            )}
          </div>

          {ratingValue && (
            <div className="zc-rating">
              <AiFillStar className="zc-rating-star" size={14} />
              <span className="zc-rating-val">{ratingValue}</span>
            </div>
          )}
        </div>

        {/* Row 4: Stacked Prices + Navy Pill Buy Now Button */}
        <div className="zc-row-footer">
          <div className="zc-price-stack">
            {originalPrice > currentPrice && (
              <span className="zc-price-original">
                Rs.{originalPrice.toLocaleString()}
              </span>
            )}
            <span className="zc-price-current">
              Rs.{currentPrice.toLocaleString()}
            </span>
          </div>

          <button type="button" className="zc-buy-btn" onClick={handleBuyNow}>
            Buy Now
          </button>
        </div>
      </div>

      {/* Centered Gift Reveal Overlay (No Panel, Only Item + Small Close Button) */}
      {giftOpen && (
        <div
          className="zc-gift-modal-overlay"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setGiftOpen(false);
          }}
        >
          <div
            className="zc-gift-reveal-only"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            <button
              type="button"
              className="zc-gift-close-btn"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setGiftOpen(false);
              }}
              aria-label="Close gift preview"
            >
              <FiX size={13} />
            </button>

            <div className="zc-gift-reveal-stage">
              <div className="zc-gift-stage-inner">
                <span className="zc-gift-badge">✦ FREE GIFT ✦</span>
                <div className="zc-gift-img-wrap">
                  <img
                    src="/images/gift-jhumky.png"
                    alt="Complimentary Jhumka Earrings"
                    className="zc-gift-item-img"
                    draggable={false}
                  />
                </div>
                <div className="zc-gift-stage-footer">
                  <span className="zc-gift-title">Complimentary Jhumka</span>
                  <span className="zc-gift-sub">Included free with your order</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </Link>
  );
};

export default ProductCard;
