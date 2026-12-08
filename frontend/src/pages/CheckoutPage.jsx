import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { clearCart, saveShippingAddress, savePaymentMethod } from '../store/cartSlice';
import toast from 'react-hot-toast';
import { FiMapPin, FiCreditCard, FiPackage, FiShoppingBag } from 'react-icons/fi';
import { getProductImage } from '../utils/imageHelper';

const STORE_WALLETS = {
  EasyPaisa: {
    number: import.meta.env.VITE_EASYPAISA_NUMBER || '0300-1234567',
    title: import.meta.env.VITE_ACCOUNT_TITLE || 'Ronaq-e-Pikar Clothing',
  },
  JazzCash: {
    number: import.meta.env.VITE_JAZZCASH_NUMBER || '0300-1234567',
    title: import.meta.env.VITE_ACCOUNT_TITLE || 'Ronaq-e-Pikar Clothing',
  },
};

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
  const [walletDetails, setWalletDetails] = useState({
    walletNumber: userInfo?.phone || '',
    transactionId: '',
  });

  useEffect(() => {
    if (!userInfo) {
      toast.error('Please sign in to proceed to checkout');
      navigate('/login?redirect=/checkout');
    }
  }, [userInfo, navigate]);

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
    if (payment === 'EasyPaisa' || payment === 'JazzCash') {
      if (!walletDetails.walletNumber.trim() || !walletDetails.transactionId.trim()) {
        toast.error(`Please enter your ${payment} mobile number and Transaction ID (TID)`);
        return;
      }
    }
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
        paymentResult:
          payment === 'EasyPaisa' || payment === 'JazzCash'
            ? walletDetails
            : undefined,
        itemsPrice,
        shippingPrice,
        totalPrice,
      });

      dispatch(clearCart());

      if (payment === 'Card') {
        try {
          const stripeRes = await API.post(`/orders/${data._id}/stripe-session`);
          if (stripeRes.data?.mode === 'stripe' && stripeRes.data?.url) {
            window.location.href = stripeRes.data.url;
            return;
          }
        } catch {
          // Fall through to order page where Card payment can be completed
        }
        toast.success('Order created! Complete your card payment below.');
        navigate(`/order/${data._id}`);
        return;
      }

      toast.success('Order placed successfully!');
      navigate(`/order/${data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  if (!userInfo) return null;

  if (cartItems.length === 0) {
    return (
      <div className="section">
        <div className="container" style={{ textAlign: 'center', padding: '80px 24px' }}>
          <FiShoppingBag size={56} color="var(--gold)" style={{ marginBottom: 16 }} />
          <h2 style={{ fontFamily: 'Playfair Display', color: '#ffffff', marginBottom: 12 }}>Your Shopping Bag is Empty</h2>
          <p style={{ color: 'rgba(255,255,255,0.65)', marginBottom: 28 }}>Add items to your bag before checking out.</p>
          <Link to="/products" className="btn btn-primary btn-lg">Browse Collection</Link>
        </div>
      </div>
    );
  }

  const paymentOptions = [
    { value: 'COD', icon: '💵', label: 'Cash on Delivery', desc: 'Pay in cash when you receive your order' },
    { value: 'EasyPaisa', icon: '📱', label: 'EasyPaisa', desc: 'Pay via EasyPaisa mobile wallet' },
    { value: 'JazzCash', icon: '📲', label: 'JazzCash', desc: 'Pay via JazzCash mobile wallet' },
    { value: 'Card', icon: '💳', label: 'Debit/Credit Card', desc: 'Visa, MasterCard secure card payment' },
  ];

  const activeWallet = STORE_WALLETS[payment];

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

                  {/* EasyPaisa / JazzCash Transfer Instructions & TID */}
                  {activeWallet && (
                    <div style={{
                      marginTop: 16, marginBottom: 16, padding: 18, borderRadius: 12,
                      background: 'rgba(201, 168, 76, 0.08)', border: '1px solid rgba(201, 168, 76, 0.35)',
                    }}>
                      <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--gold)', marginBottom: 6 }}>
                        {payment} Transfer Details
                      </div>
                      <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)', marginBottom: 14, lineHeight: 1.6 }}>
                        Send <strong>Rs. {totalPrice.toLocaleString()}</strong> to <strong>{activeWallet.number}</strong> ({activeWallet.title}) and enter your transaction details below:
                      </p>
                      <div className="form-row">
                        <div className="input-group" style={{ marginBottom: 0 }}>
                          <label>Sender {payment} Number *</label>
                          <input
                            className="form-input"
                            value={walletDetails.walletNumber}
                            onChange={(e) => setWalletDetails({ ...walletDetails, walletNumber: e.target.value })}
                            placeholder="03XX-XXXXXXX"
                            required
                          />
                        </div>
                        <div className="input-group" style={{ marginBottom: 0 }}>
                          <label>Transaction ID (TID) *</label>
                          <input
                            className="form-input"
                            value={walletDetails.transactionId}
                            onChange={(e) => setWalletDetails({ ...walletDetails, transactionId: e.target.value })}
                            placeholder="e.g. TID12345678"
                            required
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {payment === 'Card' && (
                    <div style={{
                      marginTop: 16, marginBottom: 16, padding: 14, borderRadius: 10,
                      background: 'rgba(255, 255, 255, 0.04)', border: '1px solid rgba(201, 168, 76, 0.25)',
                      fontSize: 13, color: 'rgba(255,255,255,0.8)',
                    }}>
                      💳 After reviewing your order, you will be directed to secure Visa / MasterCard payment checkout.
                    </div>
                  )}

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
                  <div style={{ fontSize: 14, color: '#ffffff' }}>
                    {payment}
                    {(payment === 'EasyPaisa' || payment === 'JazzCash') && (
                      <span style={{ color: 'rgba(255,255,255,0.7)', marginLeft: 8 }}>
                        (Sender: {walletDetails.walletNumber} · TID: {walletDetails.transactionId})
                      </span>
                    )}
                  </div>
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
                    {loading ? 'Placing Order...' : payment === 'Card' ? '✓ Place Order & Pay with Card' : '✓ Place Order'}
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
            <div style={{ height: 1, background: 'rgba(201, 168, 76, 0.2)', margin: '12px 0' }} />
            <div className="order-summary-item" style={{ fontSize: 18, fontWeight: 700, color: 'var(--gold)' }}>
              <span>Total</span>
              <span>Rs. {totalPrice.toLocaleString()}</span>
            </div>
            <p style={{ fontSize: 12, color: 'rgba(255, 255, 255, 0.55)', marginTop: 12, textAlign: 'center' }}>
              🔒 100% Secure Checkout · Free Shipping above Rs. 5,000
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
