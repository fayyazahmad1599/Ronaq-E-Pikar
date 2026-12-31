import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import API from '../api/axios';
import { addToCart } from '../store/cartSlice';
import { setCredentials } from '../store/authSlice';
import { FiShoppingBag, FiHeart, FiShare2, FiChevronRight, FiX } from 'react-icons/fi';
import { AiFillStar, AiOutlineStar } from 'react-icons/ai';
import toast from 'react-hot-toast';
import {
  getProductImages,
  getCardImage,
  isWomensProduct,
  isMensProduct,
} from '../utils/imageHelper';
import { getProductPricing } from '../utils/priceHelper';
import ProductCard from '../components/ProductCard';
import './ProductDetailPage.css';

const PLACEHOLDER = 'https://placehold.co/600x750/1a2744/c9a84c?text=R&font=playfair-display';

const COLOR_MAP = {
  'Navy Blue': '#1a2744', 'White': '#ffffff', 'Beige': '#c8ad8f',
  'Black': '#000000', 'Maroon': '#800000', 'Olive': '#708238',
  'Dark Blue': '#003087', 'Charcoal': '#36454f', 'Sky Blue': '#87ceeb',
  'Pink': '#ffc0cb', 'Lilac': '#c8a2c8', 'Gold': '#ffd700',
  'Cream': '#fffdd0', 'Emerald': '#50c878', 'Teal': '#008080',
};

const Stars = ({ rating, size = 16 }) => (
  <div className="stars" style={{ fontSize: size }}>
    {[1, 2, 3, 4, 5].map((star) =>
      star <= Math.round(rating) ? <AiFillStar key={star} /> : <AiOutlineStar key={star} />
    )}
  </div>
);

const ProductDetailPage = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { userInfo } = useSelector((state) => state.auth);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [related, setRelated] = useState([]);
  const [selectedImg, setSelectedImg] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [qty, setQty] = useState(1);
  const [giftOpen, setGiftOpen] = useState(false);

  const fetchProduct = useCallback(async () => {
    try {
      setLoading(true);
      setSelectedImg(0);
      setGiftOpen(false);
      const { data } = await API.get(`/products/${id}`);
      setProduct(data);
      setSelectedSize(data.sizes?.[0] || '');
      setSelectedColor(data.colors?.[0] || '');
      const rel = await API.get(`/products?category=${data.category}&pageSize=4`);
      setRelated(rel.data.products?.filter((p) => p._id !== id) || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  const isWishlisted = Boolean(
    userInfo?.wishlist?.some((w) => w === product?._id || w?._id === product?._id)
  );

  const handleToggleWishlist = async () => {
    if (!userInfo) {
      toast.error('Please login to save to wishlist');
      navigate(`/login?redirect=/product/${id}`);
      return;
    }
    try {
      const { data } = await API.put(`/users/wishlist/${product._id}`);
      dispatch(setCredentials({ ...userInfo, wishlist: data.wishlist }));
      toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist!');
    } catch {
      toast.error('Failed to update wishlist');
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: product.name, url });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success('Product link copied to clipboard!');
      }
    } catch {
      // User cancelled native share sheet
    }
  };

  const variantParam = searchParams.get('v');
  const parsedVariant =
    variantParam !== null && variantParam !== '' && !Number.isNaN(Number(variantParam))
      ? Number(variantParam)
      : location.state?.cardIndex;
  const almariImg = variantParam === null ? location.state?.almariImage : null;
  const isAlmariCutout = Boolean(almariImg && almariImg.startsWith('/images/almari-'));
  const useStudioVariant = (!almariImg && (isWomensProduct(product) || isMensProduct(product))) || isAlmariCutout;

  const images = isAlmariCutout
    ? [almariImg]
    : almariImg
      ? [almariImg, ...getProductImages(product).filter((img) => img !== almariImg)]
      : useStudioVariant
        ? [
          location.state?.cardImage ||
          getCardImage(product, typeof parsedVariant === 'number' ? parsedVariant : undefined),
        ]
        : getProductImages(product);

  const handleAddToCart = () => {
    if (!selectedSize) { toast.error('Please select a size'); return; }
    dispatch(
      addToCart({
        ...product,
        qty,
        size: selectedSize,
        color: selectedColor,
        selectedImage: images[selectedImg] || images[0],
      })
    );
    window.dispatchEvent(new Event('open-cart'));
    toast.success(`${product.name} added to cart!`, {
      style: { background: '#1a2744', color: 'white' },
      iconTheme: { primary: '#c9a84c', secondary: 'white' },
    });
  };

  if (loading) return <div className="loader-wrap" style={{ minHeight: '60vh' }}><div className="loader" /></div>;
  if (!product) return <div style={{ textAlign: 'center', padding: '80px' }}>Product not found</div>;

  const { currentPrice, originalPrice: displayOriginalPrice, discountPercent: discountPct } =
    getProductPricing(product);

  return (
    <div className="product-detail-page-wrap">
      {/* Breadcrumb */}
      <div className="breadcrumb-section">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">Home</Link>
            <FiChevronRight className="breadcrumb-sep" />
            <Link to={`/${product.category.toLowerCase()}`}>{product.category}'s</Link>
            <FiChevronRight className="breadcrumb-sep" />
            <span className="active-crumb">{product.name}</span>
          </div>
        </div>
      </div>

      <div className="section" style={{ padding: '30px 0 60px' }}>
        <div className="container">
          <div className="product-detail-grid">
            {/* Gallery (Compact image & natural shared scroll with details) */}
            <div className="product-gallery">
              <div className={`gallery-main ${useStudioVariant ? 'is-studio-view' : ''} ${giftOpen ? 'is-gift-open' : ''}`}>
                <button
                  type="button"
                  className="zc-gift-trigger pd-gift-trigger"
                  onClick={(e) => {
                    e.stopPropagation();
                    setGiftOpen(true);
                  }}
                  title="Tap to open your free gift!"
                  aria-label="Open complimentary gift"
                >
                  <svg viewBox="0 0 36 36" fill="none" className="zc-gift-box-svg" aria-hidden="true">
                    <defs>
                      <linearGradient id="pdGiftNavyBody" x1="6" y1="15" x2="30" y2="31" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#1e3a6e" />
                        <stop offset="52%" stopColor="#0f2342" />
                        <stop offset="100%" stopColor="#081326" />
                      </linearGradient>
                      <linearGradient id="pdGiftNavyLid" x1="4" y1="10.5" x2="32" y2="16.5" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#284c8a" />
                        <stop offset="50%" stopColor="#152e56" />
                        <stop offset="100%" stopColor="#0b1c38" />
                      </linearGradient>
                      <linearGradient id="pdGiftWhiteRibbon" x1="15" y1="5" x2="21" y2="31" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#ffffff" />
                        <stop offset="55%" stopColor="#f1f5f9" />
                        <stop offset="100%" stopColor="#cbd5e1" />
                      </linearGradient>
                      <linearGradient id="pdGiftWhiteHoriz" x1="6" y1="21" x2="30" y2="24.5" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#e2e8f0" />
                        <stop offset="50%" stopColor="#ffffff" />
                        <stop offset="100%" stopColor="#cbd5e1" />
                      </linearGradient>
                    </defs>
                    <ellipse cx="18" cy="32.2" rx="10" ry="1.8" fill="rgba(15,35,66,0.22)" />
                    <path d="M8.5 7.2L9.1 8.6L10.5 9.2L9.1 9.8L8.5 11.2L7.9 9.8L6.5 9.2L7.9 8.6L8.5 7.2Z" fill="#1e3a6e" opacity="0.65" />
                    <path d="M27.6 6.8L28.1 7.9L29.2 8.4L28.1 8.9L27.6 10L27.1 8.9L26 8.4L27.1 7.9L27.6 6.8Z" fill="#0f2342" opacity="0.5" />
                    <rect x="6" y="15.2" width="24" height="15.6" rx="3" fill="url(#pdGiftNavyBody)" />
                    <rect x="7.5" y="16.4" width="2.2" height="13" rx="1" fill="#ffffff" opacity="0.12" />
                    <rect x="6" y="21.2" width="24" height="3.2" fill="url(#pdGiftWhiteHoriz)" />
                    <rect x="6" y="15.6" width="24" height="1.4" fill="rgba(2,8,23,0.45)" />
                    <rect x="4.5" y="10.8" width="27" height="5.4" rx="2" fill="url(#pdGiftNavyLid)" />
                    <rect x="16" y="10.8" width="4" height="20" rx="0.5" fill="url(#pdGiftWhiteRibbon)" />
                    <rect x="17.3" y="10.8" width="1.1" height="20" fill="#ffffff" opacity="0.9" />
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
                    <path d="M16 9.8C13.6 9.2 11.9 7.8 12.3 6.6" stroke="#ffffff" strokeWidth="0.7" strokeLinecap="round" opacity="0.8" />
                    <path d="M20 9.8C22.4 9.2 24.1 7.8 23.7 6.6" stroke="#ffffff" strokeWidth="0.7" strokeLinecap="round" opacity="0.8" />
                    <circle cx="18" cy="10.9" r="2.3" fill="#ffffff" stroke="#0f2342" strokeWidth="0.9" />
                    <circle cx="18" cy="10.9" r="0.9" fill="#0f2342" />
                  </svg>
                </button>

                <img
                  className="gallery-main-img"
                  src={images[selectedImg] || PLACEHOLDER}
                  alt={product.name}
                  onError={(e) => { e.target.src = PLACEHOLDER; }}
                />

                {giftOpen && (
                  <div
                    className="zc-gift-modal-overlay"
                    onClick={(e) => {
                      e.stopPropagation();
                      setGiftOpen(false);
                    }}
                  >
                    <div
                      className="zc-gift-reveal-only"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        className="zc-gift-close-btn pd-gift-close-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          setGiftOpen(false);
                        }}
                        aria-label="Close gift preview"
                      >
                        <FiX size={15} />
                      </button>

                      <div className="zc-gift-reveal-stage pd-gift-reveal-stage">
                        <div className="zc-gift-stage-inner">
                          <span className="zc-gift-badge">✦ FREE GIFT ✦</span>
                          <div className="zc-gift-img-wrap">
                            <img
                              src="/images/gift-jhumky.png"
                              alt="Complimentary Jhumka Earrings"
                              className="zc-gift-item-img pd-gift-item-img"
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
              </div>
              {images.length > 1 && (
                <div className="gallery-thumbs">
                  {images.map((img, i) => (
                    <div
                      key={i}
                      className={`gallery-thumb ${selectedImg === i ? 'active' : ''}`}
                      onClick={() => setSelectedImg(i)}
                    >
                      <img src={img || PLACEHOLDER} alt="" onError={(e) => { e.target.src = PLACEHOLDER; }} />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Info Column */}
            <div className="product-detail-info">
              <div className="detail-category">✦ {product.subCategory || product.category} Haute Couture ✦</div>
              <h1 className="detail-title">{product.name}</h1>

              <div className="detail-rating">
                <Stars rating={product.rating} />
                <span style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>
                  {product.rating?.toFixed(1)} · {product.numReviews} reviews
                </span>
                <span className={`stock-badge-pill ${product.countInStock > 0 ? 'in-stock' : 'out-of-stock'}`}>
                  {product.countInStock > 0 ? `In Stock (${product.countInStock})` : 'Out of Stock'}
                </span>
              </div>

              <div className="detail-price">
                <span className="detail-price-current">Rs. {currentPrice.toLocaleString()}</span>
                {displayOriginalPrice > currentPrice && (
                  <span className="detail-price-original">Rs. {displayOriginalPrice.toLocaleString()}</span>
                )}
                {discountPct > 0 && <span className="detail-price-off">{discountPct}% OFF</span>}
              </div>

              {/* Sizes */}
              {product.sizes?.length > 0 && (
                <div style={{ marginBottom: 24 }}>
                  <div className="option-label">
                    Select Size: <strong>{selectedSize}</strong>
                  </div>
                  <div className="detail-sizes">
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        className={`detail-size-btn ${selectedSize === size ? 'active' : ''}`}
                        onClick={() => setSelectedSize(size)}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Colors */}
              {product.colors?.length > 0 && (
                <div style={{ marginBottom: 24 }}>
                  <div className="option-label">
                    Select Color: <strong>{selectedColor}</strong>
                  </div>
                  <div className="detail-colors">
                    {product.colors.map((color) => (
                      <button
                        key={color}
                        className={`detail-color-btn ${selectedColor === color ? 'active' : ''}`}
                        style={{
                          background: COLOR_MAP[color] || '#ccc',
                          border: '2px solid',
                          borderColor: COLOR_MAP[color] === '#ffffff' ? '#ddd' : (COLOR_MAP[color] || '#ccc'),
                        }}
                        onClick={() => setSelectedColor(color)}
                        title={color}
                      />
                    ))}
                  </div>
                </div>
              )}

              <div className="detail-divider" />

              {/* Single unified actions row: Quantity + Add to Bag + Wishlist + Share */}
              <div className="detail-actions-row">
                <div className="qty-control">
                  <button className="qty-btn" onClick={() => setQty(Math.max(1, qty - 1))}>-</button>
                  <span className="qty-value">{qty}</span>
                  <button className="qty-btn" onClick={() => setQty(Math.min(product.countInStock, qty + 1))}>+</button>
                </div>

                <button
                  className="btn-add-bag-luxury"
                  onClick={handleAddToCart}
                  disabled={product.countInStock === 0}
                >
                  <FiShoppingBag size={17} />
                  <span>Add to Bag</span>
                </button>
                <button
                  className="btn-icon-luxury"
                  title={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
                  onClick={handleToggleWishlist}
                  style={isWishlisted ? { color: '#ef4444', borderColor: '#ef4444' } : undefined}
                >
                  <FiHeart size={17} fill={isWishlisted ? '#ef4444' : 'none'} />
                </button>
                <button className="btn-icon-luxury" title="Share" onClick={handleShare}>
                  <FiShare2 size={17} />
                </button>
              </div>

              {product.fabric && (
                <div style={{ marginTop: 18, fontSize: 13.5, color: 'var(--text-muted)' }}>
                  <strong style={{ color: 'var(--navy)' }}>Fabric:</strong> {product.fabric}
                </div>
              )}
              {product.description && (
                <p style={{ marginTop: 12, fontSize: 14, color: 'var(--text-dark)', lineHeight: 1.7 }}>
                  {product.description}
                </p>
              )}
            </div>
          </div>

          {/* Related Products */}
          {related.length > 0 && (
            <div style={{ marginTop: 56 }}>
              <h2 style={{ fontFamily: 'Playfair Display', color: 'var(--navy)', marginBottom: 24 }}>You May Also Like</h2>
              <div className="collection-products-grid">
                {related.slice(0, 4).map((item, idx) => (
                  <ProductCard key={item._id} product={item} cardIndex={idx} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
