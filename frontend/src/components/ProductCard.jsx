import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../store/cartSlice';
import { setCredentials } from '../store/authSlice';
import { FiHeart, FiEye, FiShoppingBag } from 'react-icons/fi';
import { AiFillStar, AiOutlineStar } from 'react-icons/ai';
import toast from 'react-hot-toast';
import API from '../api/axios';
import { getProductImage } from '../utils/imageHelper';

const PLACEHOLDER = 'https://placehold.co/400x500/1a2744/c9a84c?text=R&font=playfair-display';

const COLOR_MAP = {
  'Navy Blue': '#1a2744', 'White': '#ffffff', 'Beige': '#c8ad8f',
  'Black': '#000000', 'Maroon': '#800000', 'Olive': '#708238',
  'Dark Blue': '#003087', 'Charcoal': '#36454f', 'Sky Blue': '#87ceeb',
  'Mint': '#3eb489', 'Cream': '#fffdd0', 'Off White': '#faf9f6',
  'Pink': '#ffc0cb', 'Lilac': '#c8a2c8', 'Yellow Mustard': '#e1ad21',
  'Coral': '#ff7f50', 'Powder Blue': '#b0e0e6', 'Blush Pink': '#ffb6c1',
  'Mauve': '#e0b0ff', 'Wine Red': '#722f37', 'Emerald': '#50c878',
  'Royal Blue': '#4169e1', 'Dusty Rose': '#dcae96', 'Ivory': '#fffff0',
  'Sage Green': '#b2ac88', 'Gold': '#ffd700', 'Camel': '#c19a6b',
  'Deep Red': '#8b0000', 'Teal': '#008080', 'Burgundy': '#800020',
  'Forest Green': '#228b22',
};

const Stars = ({ rating }) => (
  <div className="stars">
    {[1, 2, 3, 4, 5].map((star) =>
      star <= Math.round(rating) ? (
        <AiFillStar key={star} />
      ) : (
        <AiOutlineStar key={star} />
      )
    )}
  </div>
);

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { userInfo } = useSelector((state) => state.auth);
  const [wishlisted, setWishlisted] = useState(
    Boolean(userInfo?.wishlist?.some((id) => id === product._id || id?._id === product._id))
  );

  useEffect(() => {
    setWishlisted(
      Boolean(userInfo?.wishlist?.some((id) => id === product._id || id?._id === product._id))
    );
  }, [userInfo, product._id]);

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const size = product.sizes?.[0] || 'M';
    const color = product.colors?.[0] || '';
    dispatch(addToCart({ ...product, qty: 1, size, color }));
    window.dispatchEvent(new Event('open-cart'));
    toast.success(`${product.name} added to cart!`, {
      style: { background: '#1a2744', color: 'white' },
      iconTheme: { primary: '#c9a84c', secondary: 'white' },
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
      setWishlisted(nextState);
      dispatch(setCredentials({ ...userInfo, wishlist: data.wishlist }));
      toast.success(nextState ? 'Added to wishlist!' : 'Removed from wishlist');
    } catch {
      toast.error('Something went wrong');
    }
  };

  const discountPercent = product.isSale && product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : product.discount || 0;

  return (
    <Link to={`/product/${product._id}`} className="product-card">
      <div className="product-img-wrap">
        <img
          src={getProductImage(product)}
          alt={product.name}
          onError={(e) => { e.target.src = getProductImage(product, 1); }}
          loading="lazy"
        />
        {/* Badges */}
        <div className="product-badges">
          {product.isSale && discountPercent > 0 && (
            <span className="badge badge-sale">{discountPercent}% OFF</span>
          )}
          {product.isNewArrival && <span className="badge badge-new">New</span>}
          {product.isFeatured && !product.isSale && <span className="badge badge-featured">Featured</span>}
        </div>

        {/* Action buttons */}
        <div className="product-actions">
          <button
            className={`product-action-btn ${wishlisted ? 'wishlisted' : ''}`}
            onClick={handleWishlist}
            title="Wishlist"
          >
            {wishlisted ? '❤️' : <FiHeart size={16} />}
          </button>
          <button
            className="product-action-btn"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              navigate(`/product/${product._id}`);
            }}
            title="Quick View"
          >
            <FiEye size={16} />
          </button>
        </div>

        {/* Add to cart overlay */}
        <button className="product-add-btn" onClick={handleAddToCart}>
          <FiShoppingBag size={13} style={{ marginRight: 6 }} />
          Add to Bag
        </button>
      </div>

      <div className="product-info">
        {/* Colors */}
        {product.colors?.length > 0 && (
          <div className="product-colors">
            {product.colors.slice(0, 4).map((color) => (
              <span
                key={color}
                className="color-dot"
                style={{
                  background: COLOR_MAP[color] || '#ccc',
                  borderColor: COLOR_MAP[color] === '#ffffff' ? '#ddd' : 'transparent',
                }}
                title={color}
              />
            ))}
            {product.colors.length > 4 && (
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>+{product.colors.length - 4}</span>
            )}
          </div>
        )}

        <div className="product-name">{product.name}</div>

        {/* Rating */}
        {product.numReviews > 0 && (
          <div className="product-rating">
            <Stars rating={product.rating} />
            <span className="rating-count">({product.numReviews})</span>
          </div>
        )}

        {/* Price */}
        <div className="product-price">
          <span className="price-current">Rs. {product.price?.toLocaleString()}</span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="price-original">Rs. {product.originalPrice?.toLocaleString()}</span>
          )}
          {discountPercent > 0 && (
            <span className="price-discount">-{discountPercent}%</span>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
