import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { removeFromCart, updateCartQty, clearCart } from '../store/cartSlice';
import { FiX, FiTrash2, FiPlus, FiMinus, FiShoppingBag } from 'react-icons/fi';
import { getProductImage } from '../utils/imageHelper';

const PLACEHOLDER = 'https://placehold.co/80x100/1a2744/c9a84c?text=R&font=playfair-display';

const CartSidebar = ({ open, onClose }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { cartItems } = useSelector((state) => state.cart);

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shipping = subtotal > 0 ? (subtotal >= 5000 ? 0 : 250) : 0;
  const total = subtotal + shipping;

  const handleQty = (item, type) => {
    const qty = type === 'inc' ? item.qty + 1 : item.qty - 1;
    if (qty < 1) {
      dispatch(removeFromCart({ id: item._id, size: item.size, color: item.color }));
    } else {
      dispatch(updateCartQty({ id: item._id, size: item.size, color: item.color, qty }));
    }
  };

  const handleCheckout = () => {
    onClose();
    navigate('/checkout');
  };

  return (
    <>
      <div className={`cart-overlay ${open ? 'open' : ''}`} onClick={onClose} />
      <div className={`cart-sidebar ${open ? 'open' : ''}`}>
        {/* Header */}
        <div className="cart-header">
          <h2>Shopping Bag ({cartItems.length})</h2>
          <button className="cart-close" onClick={onClose}><FiX /></button>
        </div>

        {/* Items */}
        <div className="cart-items">
          {cartItems.length === 0 ? (
            <div className="cart-empty">
              <div className="cart-empty-icon"><FiShoppingBag size={64} color="var(--navy)" /></div>
              <h3>Your bag is empty</h3>
              <p>Add some beautiful pieces to get started</p>
              <button className="btn btn-primary" onClick={onClose}>Continue Shopping</button>
            </div>
          ) : (
            cartItems.map((item, idx) => (
              <div key={idx} className="cart-item">
                <div className="cart-item-img">
                  <img
                    src={item.selectedImage || getProductImage(item)}
                    alt={item.name}
                    onError={(e) => { e.target.src = getProductImage(item, 1); }}
                  />
                </div>
                <div className="cart-item-info">
                  <div className="cart-item-name">{item.name}</div>
                  <div className="cart-item-meta">
                    {item.size && <span>Size: {item.size}</span>}
                    {item.color && <span> · {item.color}</span>}
                  </div>
                  <div className="cart-item-price">Rs. {(item.price * item.qty).toLocaleString()}</div>
                  <div className="qty-control">
                    <button className="qty-btn" onClick={() => handleQty(item, 'dec')}><FiMinus size={12} /></button>
                    <span className="qty-value">{item.qty}</span>
                    <button className="qty-btn" onClick={() => handleQty(item, 'inc')}><FiPlus size={12} /></button>
                  </div>
                </div>
                <button
                  className="cart-item-remove"
                  onClick={() => dispatch(removeFromCart({ id: item._id, size: item.size, color: item.color }))}
                >
                  <FiTrash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cartItems.length > 0 && (
          <div className="cart-footer">
            <div className="cart-total">
              <span className="cart-total-label">Subtotal</span>
              <span>Rs. {subtotal.toLocaleString()}</span>
            </div>
            <div className="cart-total">
              <span className="cart-total-label">Shipping</span>
              <span>{shipping === 0 ? 'FREE' : `Rs. ${shipping}`}</span>
            </div>
            <div className="cart-total" style={{ borderTop: '2px solid var(--navy)', paddingTop: 12, marginTop: 8 }}>
              <span className="cart-total-label" style={{ fontWeight: 700, color: 'var(--navy)' }}>Total</span>
              <span className="cart-total-value">Rs. {total.toLocaleString()}</span>
            </div>
            <p className="cart-shipping-note">
              {subtotal >= 5000
                ? '🎉 You qualify for FREE shipping!'
                : `Add Rs. ${(5000 - subtotal).toLocaleString()} more for FREE shipping`}
            </p>
            <button className="btn btn-primary btn-full" onClick={handleCheckout}>
              Proceed to Checkout →
            </button>
            <button
              className="btn btn-outline btn-full"
              style={{ marginTop: 10 }}
              onClick={onClose}
            >
              Continue Shopping
            </button>
          </div>
        )}
      </div>
    </>
  );
};

export default CartSidebar;
