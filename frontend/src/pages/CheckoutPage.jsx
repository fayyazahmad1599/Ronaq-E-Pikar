import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { clearCart, saveShippingAddress, savePaymentMethod } from '../store/cartSlice';
import toast from 'react-hot-toast';
import { FiMapPin, FiCreditCard, FiPackage } from 'react-icons/fi';
import { getProductImage } from '../utils/imageHelper';

const CheckoutPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { cartItems, shippingAddress, paymentMethod: savedPM } = useSelector((state) => state.cart);
  const { userInfo } = useSelector((state) => state.auth);

  const [step, setStep] = useState(1); // 1: shipping, 2: payment, 3: review
  const [loading, setLoading] = useState(false);

  const [shipping, setShipping] = useState({
    fullName: shippingAddress.fullName || userInfo?.name || '',
    phone: shippingAddress.phone || userInfo?.phone || '',
    address: shippingAddress.address || '',
    city: shippingAddress.city || '',
    postalCode: shippingAddress.postalCode || '',
    country: 'Pakistan',
  });
  const [payment, setPayment] = useState(savedPM || 'COD');

  const itemsPrice = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shippingPrice = itemsPrice >= 5000 ? 0 : 250;
  const totalPrice = itemsPrice + shippingPrice;

  const handleShippingSubmit = (e) => {
    e.preventDefault();
    dispatch(saveShippingAddress(shipping));
    setStep(2);
    window.scrollTo(0, 0);
  };

  const handlePaymentSubmit = (e) => {
    e.preventDefault();
    dispatch(savePaymentMethod(payment));
    setStep(3);
    window.scrollTo(0, 0);
  };

  const handlePlaceOrder = async () => {
    setLoading(true);
    try {
      const { data } = await API.post('/orders', {
        orderItems: cartItems.map((item) => ({
          name: item.name,
          qty: item.qty,
          image: item.images?.[0] || '',
          price: item.price,
          size: item.size,
          color: item.color,
          product: item._id,
        })),
        shippingAddress: shipping,
        paymentMethod: payment,
        itemsPrice,
        shippingPrice,
        totalPrice,
      });
      dispatch(clearCart());
      toast.success('Order placed successfully! 🎉');
      navigate(`/order/${data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  const PLACEHOLDER = 'https://placehold.co/56x70/1a2744/c9a84c?text=R';

  const paymentOptions = [
    { value: 'COD', icon: '💵', label: 'Cash on Delivery', desc: 'Pay when you receive your order' },
    { value: 'EasyPaisa', icon: '📱', label: 'EasyPaisa', desc: 'Pay via EasyPaisa mobile wallet' },
    { value: 'JazzCash', icon: '📲', label: 'JazzCash', desc: 'Pay via JazzCash mobile wallet' },
    { value: 'Card', icon: '💳', label: 'Debit/Credit Card', desc: 'Visa, MasterCard, etc.' },
  ];

  return (
    <div className="section">
      <div className="container">
        <h1 style={{ fontFamily: 'Playfair Display', color: '#ffffff', marginBottom: 32 }}>Checkout</h1>

        {/* Steps */}
        <div style={{ display: 'flex', gap: 0, marginBottom: 40 }}>
          {[
            { num: 1, label: 'Shipping', icon: <FiMapPin /> },
            { num: 2, label: 'Payment', icon: <FiCreditCard /> },
            { num: 3, label: 'Review', icon: <FiPackage /> },
          ].map((s, i, arr) => (
            <React.Fragment key={s.num}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{
                  width: 36, height: 36, borderRadius: '50%',
                  background: step >= s.num ? 'linear-gradient(135deg, #c9a84c 0%, #aa8323 100%)' : 'rgba(255,255,255,0.1)',
                  color: step >= s.num ? '#080f1a' : 'rgba(255,255,255,0.5)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 16, fontWeight: 700, transition: 'all 0.3s',
                  boxShadow: step >= s.num ? '0 2px 8px rgba(201,168,76,0.4)' : 'none',
                }}>
                  {step > s.num ? '✓' : s.num}
                </div>
                <span style={{ fontSize: 14, fontWeight: step === s.num ? 700 : 400, color: step === s.num ? 'var(--gold)' : 'rgba(255,255,255,0.5)' }}>
                  {s.label}
                </span>
              </div>
              {i < arr.length - 1 && (
                <div style={{ flex: 1, height: 2, background: step > s.num ? 'var(--gold)' : 'rgba(255,255,255,0.15)', margin: '18px 16px', transition: 'all 0.3s' }} />
              )}
            </React.Fragment>
          ))}
        </div>

        <div className="checkout-grid">
          {/* Left - Forms */}
          <div>
            {/* Step 1: Shipping */}
            {step === 1 && (
              <div className="checkout-form-section">
                <div className="checkout-section-title">
                  <span className="step-num">1</span> Shipping Address
                </div>
                <form onSubmit={handleShippingSubmit}>
                  <div className="form-row">
                    <div className="input-group">
                      <label>Full Name *</label>
                      <input className="form-input" value={shipping.fullName} onChange={(e) => setShipping({ ...shipping, fullName: e.target.value })} required placeholder="Muhammad Ali" />
                    </div>
                    <div className="input-group">
                      <label>Phone Number *</label>
                      <input className="form-input" value={shipping.phone} onChange={(e) => setShipping({ ...shipping, phone: e.target.value })} required placeholder="03XX-XXXXXXX" />
                    </div>
                  </div>
                  <div className="input-group">
                    <label>Full Address *</label>
                    <input className="form-input" value={shipping.address} onChange={(e) => setShipping({ ...shipping, address: e.target.value })} required placeholder="House #, Street, Area" />
                  </div>
                  <div className="form-row">
                    <div className="input-group">
                      <label>City *</label>
                      <select className="form-input" value={shipping.city} onChange={(e) => setShipping({ ...shipping, city: e.target.value })} required>
                        <option value="">Select City</option>
                        {['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Peshawar', 'Quetta', 'Sialkot', 'Gujranwala', 'Other'].map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                    <div className="input-group">
                      <label>Postal Code</label>
                      <input className="form-input" value={shipping.postalCode} onChange={(e) => setShipping({ ...shipping, postalCode: e.target.value })} placeholder="54000" />
                    </div>
                  </div>
                  <div className="input-group">
                    <label>Country</label>
                    <input className="form-input" value="Pakistan" readOnly />
                  </div>
                  <button type="submit" className="btn btn-primary btn-lg">Continue to Payment →</button>
                </form>
              </div>
            )}

            {/* Step 2: Payment */}
            {step === 2 && (
              <div className="checkout-form-section">
                <div className="checkout-section-title">
                  <span className="step-num">2</span> Payment Method
                </div>
                <form onSubmit={handlePaymentSubmit}>
                  {paymentOptions.map((opt) => (
                    <label key={opt.value} className={`payment-option ${payment === opt.value ? 'selected' : ''}`}>
                      <input type="radio" name="payment" value={opt.value} checked={payment === opt.value} onChange={() => setPayment(opt.value)} />
                      <span className="payment-option-icon">{opt.icon}</span>
                      <div>
                        <div className="payment-option-label">{opt.label}</div>
                        <div className="payment-option-desc">{opt.desc}</div>
                      </div>
                    </label>
                  ))}
                  <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                    <button type="button" className="btn btn-outline" onClick={() => setStep(1)}>← Back</button>
                    <button type="submit" className="btn btn-primary btn-lg">Review Order →</button>
                  </div>
                </form>
              </div>
            )}

            {/* Step 3: Review */}
            {step === 3 && (
              <div className="checkout-form-section">
                <div className="checkout-section-title">
                  <span className="step-num">3</span> Review Your Order
                </div>
                <div style={{ marginBottom: 24, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(201,168,76,0.2)', borderRadius: 8, padding: 16 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--gold)', marginBottom: 8 }}>📍 Shipping To:</div>
                  <div style={{ fontSize: 14, color: '#ffffff' }}>
                    {shipping.fullName} · {shipping.phone}<br />
                    {shipping.address}, {shipping.city}, {shipping.postalCode}, {shipping.country}
                  </div>
                </div>
                <div style={{ marginBottom: 24, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(201,168,76,0.2)', borderRadius: 8, padding: 16 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--gold)', marginBottom: 4 }}>💳 Payment Method:</div>
                  <div style={{ fontSize: 14, color: '#ffffff' }}>{payment}</div>
                </div>
                <div style={{ marginBottom: 24 }}>
                  {cartItems.map((item, i) => (
                    <div key={i} className="order-product-item">
                      <div className="order-product-img">
                        <img src={getProductImage(item)} alt={item.name} onError={(e) => { e.target.src = getProductImage(item, 1); }} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 14, fontWeight: 500, color: '#ffffff' }}>{item.name}</div>
                        <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>Size: {item.size} · Color: {item.color} · Qty: {item.qty}</div>
                        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--gold)' }}>Rs. {(item.price * item.qty).toLocaleString()}</div>
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 12 }}>
                  <button className="btn btn-outline" onClick={() => setStep(2)}>← Back</button>
                  <button className="btn btn-gold btn-lg" onClick={handlePlaceOrder} disabled={loading}>
                    {loading ? 'Placing Order...' : '✓ Place Order'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div className="order-summary-box">
            <div className="order-summary-title">Order Summary</div>
            {cartItems.map((item, i) => (
              <div key={i} className="order-summary-item">
                <span>{item.name} × {item.qty}</span>
                <span>Rs. {(item.price * item.qty).toLocaleString()}</span>
              </div>
            ))}
            <div style={{ height: 1, background: 'rgba(201, 168, 76, 0.2)', margin: '12px 0' }} />
            <div className="order-summary-item">
              <span>Subtotal</span>
              <span>Rs. {itemsPrice.toLocaleString()}</span>
            </div>
            <div className="order-summary-item">
              <span>Shipping</span>
              <span style={{ color: shippingPrice === 0 ? '#34d399' : 'inherit' }}>
                {shippingPrice === 0 ? 'FREE' : `Rs. ${shippingPrice}`}
              </span>
            </div>
            <div className="order-summary-total">
              <span>Total</span>
              <span>Rs. {totalPrice.toLocaleString()}</span>
            </div>
            {itemsPrice < 5000 && (
              <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.65)', textAlign: 'center', marginTop: 12 }}>
                Add Rs. {(5000 - itemsPrice).toLocaleString()} more for FREE shipping!
              </p>
            )}
            {itemsPrice >= 5000 && (
              <p style={{ fontSize: 12, color: '#34d399', textAlign: 'center', marginTop: 12, background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(52, 211, 153, 0.3)', padding: '6px 12px', borderRadius: 6 }}>
                🎉 You qualify for FREE shipping!
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
