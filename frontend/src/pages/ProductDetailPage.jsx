import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import API from '../api/axios';
import { addToCart } from '../store/cartSlice';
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
  const { userInfo } = useSelector((state) => state.auth);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [related, setRelated] = useState([]);
  const [selectedImg, setSelectedImg] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [qty, setQty] = useState(1);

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
                <button className="btn-icon-luxury" title="Wishlist">
                  <FiHeart size={17} />
                </button>
                <button className="btn-icon-luxury" title="Share">
                  <FiShare2 size={17} />
                </button>
              </div>
            </div>
          </div>

          {/* Related Products */}
          {related.length > 0 && (
            <div style={{ marginTop: 80 }}>
              <div className="section-header related-header" style={{ marginBottom: 32 }}>
                <div className="label">Complete The Wardrobe</div>
                <h2>You May Also Like</h2>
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
