import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import API from '../api/axios';
import { addToCart } from '../store/cartSlice';
import { FiShoppingBag, FiHeart, FiShare2, FiChevronRight, FiTruck, FiRefreshCw, FiShield } from 'react-icons/fi';
import { AiFillStar, AiOutlineStar } from 'react-icons/ai';
import toast from 'react-hot-toast';
import { getProductImages } from '../utils/imageHelper';
import ProductCard from '../components/ProductCard';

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
  const { userInfo } = useSelector((state) => state.auth);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [related, setRelated] = useState([]);
  const [selectedImg, setSelectedImg] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [qty, setQty] = useState(1);
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [activeTab, setActiveTab] = useState('description');

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const { data } = await API.get(`/products/${id}`);
        setProduct(data);
        setSelectedSize(data.sizes?.[0] || '');
        setSelectedColor(data.colors?.[0] || '');
        // Fetch related
        const rel = await API.get(`/products?category=${data.category}&pageSize=4`);
        setRelated(rel.data.products?.filter((p) => p._id !== id) || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (!selectedSize) { toast.error('Please select a size'); return; }
    dispatch(addToCart({ ...product, qty, size: selectedSize, color: selectedColor }));
    toast.success(`${product.name} added to cart!`, {
      style: { background: '#1a2744', color: 'white' },
      iconTheme: { primary: '#c9a84c', secondary: 'white' },
    });
  };

  const handleReview = async (e) => {
    e.preventDefault();
    if (!userInfo) { toast.error('Please login to write a review'); return; }
    try {
      await API.post(`/products/${id}/reviews`, review);
      toast.success('Review submitted!');
      const { data } = await API.get(`/products/${id}`);
      setProduct(data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error submitting review');
    }
  };

  if (loading) return <div className="loader-wrap" style={{ minHeight: '60vh' }}><div className="loader" /></div>;
  if (!product) return <div style={{ textAlign: 'center', padding: '80px' }}>Product not found</div>;

  const images = getProductImages(product);
  const discountPct = product.originalPrice && product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <div>
      {/* Breadcrumb */}
      <div className="breadcrumb-section">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">Home</Link>
            <FiChevronRight className="breadcrumb-sep" />
            <Link to={`/${product.category.toLowerCase()}`}>{product.category}'s</Link>
            <FiChevronRight className="breadcrumb-sep" />
            <span style={{ color: 'var(--navy)' }}>{product.name}</span>
          </div>
        </div>
      </div>

      <div className="section">
        <div className="container">
          <div className="product-detail-grid">
            {/* Gallery */}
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

            {/* Info */}
            <div className="product-detail-info">
              <div className="detail-category">{product.subCategory || product.category}</div>
              <h1 className="detail-title">{product.name}</h1>

              <div className="detail-rating">
                <Stars rating={product.rating} />
                <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>
                  {product.rating?.toFixed(1)} · {product.numReviews} reviews
                </span>
                <span style={{
                  fontSize: 12, color: product.countInStock > 0 ? '#065f46' : '#b91c1c',
                  background: product.countInStock > 0 ? '#d1fae5' : '#fee2e2',
                  padding: '2px 8px', borderRadius: 12,
                }}>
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

              {product.fabric && (
                <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 16 }}>
                  <strong style={{ color: 'var(--navy)' }}>Fabric:</strong> {product.fabric}
                </p>
              )}

              <div className="detail-divider" />

              {/* Sizes */}
              {product.sizes?.length > 0 && (
                <div style={{ marginBottom: 24 }}>
                  <div className="option-label">
                    Size: <strong>{selectedSize}</strong>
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
                    Color: <strong>{selectedColor}</strong>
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

              {/* Qty */}
              <div style={{ marginBottom: 24 }}>
                <div className="option-label">Quantity</div>
                <div className="qty-control">
                  <button className="qty-btn" onClick={() => setQty(Math.max(1, qty - 1))}>-</button>
                  <span className="qty-value">{qty}</span>
                  <button className="qty-btn" onClick={() => setQty(Math.min(product.countInStock, qty + 1))}>+</button>
                </div>
              </div>

              <div className="detail-divider" />

              {/* Actions */}
              <div className="detail-add-actions">
                <button
                  className="btn btn-primary btn-lg"
                  onClick={handleAddToCart}
                  disabled={product.countInStock === 0}
                >
                  <FiShoppingBag /> Add to Bag
                </button>
                <button className="btn btn-outline">
                  <FiHeart /> Wishlist
                </button>
                <button className="btn btn-outline">
                  <FiShare2 />
                </button>
              </div>

              {/* Features */}
              <div className="detail-features">
                <div className="detail-feature">
                  <FiTruck className="detail-feature-icon" size={18} />
                  <span className="detail-feature-text">Free delivery on orders above Rs. 5,000</span>
                </div>
                <div className="detail-feature">
                  <FiRefreshCw className="detail-feature-icon" size={18} />
                  <span className="detail-feature-text">7-day hassle-free returns & exchanges</span>
                </div>
                <div className="detail-feature">
                  <FiShield className="detail-feature-icon" size={18} />
                  <span className="detail-feature-text">100% authentic premium quality guaranteed</span>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div style={{ marginTop: 64 }}>
            <div style={{ display: 'flex', borderBottom: '2px solid var(--border)', marginBottom: 32 }}>
              {['description', 'reviews'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  style={{
                    padding: '12px 28px',
                    fontSize: 14,
                    fontWeight: 600,
                    letterSpacing: 0.5,
                    textTransform: 'capitalize',
                    borderBottom: activeTab === tab ? '2px solid var(--navy)' : 'none',
                    color: activeTab === tab ? 'var(--navy)' : 'var(--text-muted)',
                    marginBottom: -2,
                    cursor: 'pointer',
                  }}
                >
                  {tab === 'description' ? 'Description' : `Reviews (${product.numReviews})`}
                </button>
              ))}
            </div>

            {activeTab === 'description' && (
              <div style={{ maxWidth: 720, lineHeight: 1.8, color: 'var(--text-muted)', fontSize: 15 }}>
                <p>{product.description}</p>
                {product.fabric && (
                  <div style={{ marginTop: 24, background: 'var(--cream)', padding: 20, borderRadius: 8 }}>
                    <strong style={{ color: 'var(--navy)' }}>Fabric:</strong> {product.fabric}<br />
                    <strong style={{ color: 'var(--navy)' }}>Available Sizes:</strong> {product.sizes?.join(', ')}<br />
                    <strong style={{ color: 'var(--navy)' }}>Available Colors:</strong> {product.colors?.join(', ')}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div>
                {product.reviews?.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)' }}>No reviews yet. Be the first!</p>
                ) : (
                  <div style={{ display: 'grid', gap: 16, marginBottom: 32 }}>
                    {product.reviews.map((r) => (
                      <div key={r._id} style={{
                        background: 'var(--white)', padding: 20, borderRadius: 8,
                        border: '1px solid var(--border)',
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                          <div className="testimonial-avatar" style={{ width: 36, height: 36, fontSize: 14 }}>{r.name[0]}</div>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--navy)' }}>{r.name}</div>
                            <Stars rating={r.rating} size={14} />
                          </div>
                          <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text-muted)' }}>
                            {new Date(r.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p style={{ fontSize: 14, color: 'var(--text-dark)', fontStyle: 'italic' }}>"{r.comment}"</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Write Review */}
                {userInfo && (
                  <div style={{ background: 'var(--cream)', padding: 28, borderRadius: 12 }}>
                    <h3 style={{ fontFamily: 'Playfair Display', color: 'var(--navy)', marginBottom: 20 }}>Write a Review</h3>
                    <form onSubmit={handleReview}>
                      <div className="input-group">
                        <label>Rating</label>
                        <select className="form-input" value={review.rating} onChange={(e) => setReview({ ...review, rating: Number(e.target.value) })}>
                          <option value="5">⭐⭐⭐⭐⭐ Excellent</option>
                          <option value="4">⭐⭐⭐⭐ Very Good</option>
                          <option value="3">⭐⭐⭐ Good</option>
                          <option value="2">⭐⭐ Fair</option>
                          <option value="1">⭐ Poor</option>
                        </select>
                      </div>
                      <div className="input-group">
                        <label>Comment</label>
                        <textarea
                          className="form-input"
                          rows={4}
                          placeholder="Share your experience with this product..."
                          value={review.comment}
                          onChange={(e) => setReview({ ...review, comment: e.target.value })}
                          required
                        />
                      </div>
                      <button type="submit" className="btn btn-primary">Submit Review</button>
                    </form>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Related Products */}
          {related.length > 0 && (
            <div style={{ marginTop: 80 }}>
              <div className="section-header" style={{ marginBottom: 32 }}>
                <div className="label">You May Also Like</div>
                <h2>Related Products</h2>
              </div>
              <div className="products-grid">
                {related.slice(0, 4).map((p) => <ProductCard key={p._id} product={p} />)}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
