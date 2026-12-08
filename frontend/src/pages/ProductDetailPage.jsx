import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import API from '../api/axios';
import { addToCart } from '../store/cartSlice';
import { setCredentials } from '../store/authSlice';
import { FiShoppingBag, FiHeart, FiShare2, FiChevronRight } from 'react-icons/fi';
import { AiFillStar, AiOutlineStar } from 'react-icons/ai';
import toast from 'react-hot-toast';
import { getProductImages } from '../utils/imageHelper';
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
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchProduct = useCallback(async () => {
    try {
      setLoading(true);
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

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!userInfo) {
      toast.error('Please login to submit a review');
      navigate(`/login?redirect=/product/${id}`);
      return;
    }
    setSubmittingReview(true);
    try {
      await API.post(`/products/${id}/reviews`, { rating: reviewRating, comment: reviewComment });
      toast.success('Thank you! Review added.');
      setReviewComment('');
      fetchProduct();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleAddToCart = () => {
    if (!selectedSize) { toast.error('Please select a size'); return; }
    dispatch(addToCart({ ...product, qty, size: selectedSize, color: selectedColor }));
    window.dispatchEvent(new Event('open-cart'));
    toast.success(`${product.name} added to cart!`, {
      style: { background: '#1a2744', color: 'white' },
      iconTheme: { primary: '#c9a84c', secondary: 'white' },
    });
  };

  if (loading) return <div className="loader-wrap" style={{ minHeight: '60vh' }}><div className="loader" /></div>;
  if (!product) return <div style={{ textAlign: 'center', padding: '80px' }}>Product not found</div>;

  const images = getProductImages(product);
  const discountPct = product.originalPrice && product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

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
              <div className="gallery-main">
                <img
                  src={images[selectedImg] || PLACEHOLDER}
                  alt={product.name}
                  onError={(e) => { e.target.src = PLACEHOLDER; }}
                />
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
                <span style={{ fontSize: 13.5, color: 'rgba(255, 255, 255, 0.7)' }}>
                  {product.rating?.toFixed(1)} · {product.numReviews} reviews
                </span>
                <span className={`stock-badge-pill ${product.countInStock > 0 ? 'in-stock' : 'out-of-stock'}`}>
                  {product.countInStock > 0 ? `In Stock (${product.countInStock})` : 'Out of Stock'}
                </span>
              </div>

              <div className="detail-price">
                <span className="detail-price-current">Rs. {product.price?.toLocaleString()}</span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="detail-price-original">Rs. {product.originalPrice?.toLocaleString()}</span>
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
                <div style={{ marginTop: 18, fontSize: 13.5, color: 'rgba(255,255,255,0.72)' }}>
                  <strong style={{ color: 'var(--gold)' }}>Fabric:</strong> {product.fabric}
                </div>
              )}
              {product.description && (
                <p style={{ marginTop: 12, fontSize: 14, color: 'rgba(255,255,255,0.75)', lineHeight: 1.7 }}>
                  {product.description}
                </p>
              )}
            </div>
          </div>

          {/* Reviews Section */}
          <div style={{ marginTop: 56, paddingTop: 40, borderTop: '1px solid rgba(201,168,76,0.2)' }}>
            <h2 style={{ fontFamily: 'Playfair Display', color: '#ffffff', marginBottom: 24 }}>
              Customer Reviews ({product.numReviews || 0})
            </h2>
            <div className="checkout-grid">
              <div>
                {(!product.reviews || product.reviews.length === 0) ? (
                  <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14 }}>No reviews yet. Be the first to review this piece!</p>
                ) : (
                  <div style={{ display: 'grid', gap: 14 }}>
                    {product.reviews.map((rev) => (
                      <div key={rev._id} style={{ background: 'rgba(15,26,46,0.85)', border: '1px solid rgba(201,168,76,0.2)', borderRadius: 12, padding: 16 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                          <strong style={{ color: '#ffffff', fontSize: 14 }}>{rev.name}</strong>
                          <Stars rating={rev.rating} size={14} />
                        </div>
                        <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: 13.5 }}>{rev.comment}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div style={{ background: 'rgba(15,26,46,0.85)', border: '1px solid rgba(201,168,76,0.25)', borderRadius: 14, padding: 22 }}>
                <h3 style={{ fontFamily: 'Playfair Display', color: 'var(--gold)', marginBottom: 14, fontSize: '1.15rem' }}>Write a Review</h3>
                <form onSubmit={handleReviewSubmit}>
                  <div className="input-group">
                    <label>Rating</label>
                    <select className="form-input" value={reviewRating} onChange={(e) => setReviewRating(Number(e.target.value))}>
                      <option value={5}>5 - Excellent</option>
                      <option value={4}>4 - Very Good</option>
                      <option value={3}>3 - Good</option>
                      <option value={2}>2 - Fair</option>
                      <option value={1}>1 - Poor</option>
                    </select>
                  </div>
                  <div className="input-group">
                    <label>Your Comment</label>
                    <textarea className="form-input" rows={3} value={reviewComment} onChange={(e) => setReviewComment(e.target.value)} required placeholder="Share your thoughts on fabric & fit..." />
                  </div>
                  <button type="submit" className="btn btn-primary btn-sm" disabled={submittingReview}>
                    {submittingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* Related Products */}
          {related.length > 0 && (
            <div style={{ marginTop: 56 }}>
              <h2 style={{ fontFamily: 'Playfair Display', color: '#ffffff', marginBottom: 24 }}>You May Also Like</h2>
              <div className="collection-products-grid">
                {related.slice(0, 4).map((item) => (
                  <ProductCard key={item._id} product={item} />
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
