import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { FiCheckCircle, FiTruck, FiCreditCard, FiMapPin, FiPrinter, FiArrowLeft, FiLock } from 'react-icons/fi';
import { getProductImage } from '../utils/imageHelper';

const STEPS = ['Pending', 'Processing', 'Shipped', 'Delivered'];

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

const OrderDetailPage = () => {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { userInfo } = useSelector((state) => state.auth);

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);

  // Wallet submission state (for unpaid EasyPaisa / JazzCash)
  const [walletNumber, setWalletNumber] = useState('');
  const [transactionId, setTransactionId] = useState('');

  // Sandbox card modal (used when Stripe keys are not yet configured in .env)
  const [showCardModal, setShowCardModal] = useState(false);
  const [cardForm, setCardForm] = useState({ number: '', expiry: '', cvc: '', name: '' });

  const fetchOrder = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await API.get(`/orders/${id}`);
      setOrder(data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to load order');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (!userInfo) {
      navigate(`/login?redirect=/order/${id}`);
      return;
    }

    const stripeSessionId = searchParams.get('stripe_session_id');
    const paymentStatus = searchParams.get('payment');

    const init = async () => {
      if (stripeSessionId) {
        try {
          const { data } = await API.post(`/orders/${id}/verify-stripe`, { sessionId: stripeSessionId });
          setOrder(data);
          toast.success('Card payment verified successfully!');
          setSearchParams({}, { replace: true });
          setLoading(false);
          return;
        } catch (err) {
          toast.error(err.response?.data?.message || 'Payment verification failed');
        }
      } else if (paymentStatus === 'cancelled') {
        toast.error('Card payment was cancelled. You can retry anytime.');
        setSearchParams({}, { replace: true });
      }
      fetchOrder();
    };

    init();
  }, [id, userInfo, navigate, fetchOrder, searchParams, setSearchParams]);

  const handleCardPay = async () => {
    setPaying(true);
    try {
      const { data } = await API.post(`/orders/${id}/stripe-session`);
      if (data.mode === 'stripe' && data.url) {
        window.location.href = data.url;
        return;
      }
      setShowCardModal(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to initiate card payment');
    } finally {
      setPaying(false);
    }
  };

  const handleSandboxCardSubmit = async (e) => {
    e.preventDefault();
    const digits = cardForm.number.replace(/\s+/g, '');
    if (digits.length < 12) {
      toast.error('Please enter a valid card number');
      return;
    }
    setPaying(true);
    try {
      const { data } = await API.put(`/orders/${id}/pay`, {
        id: `CARD-${Date.now()}`,
        status: 'Paid',
        gateway: 'DemoCard',
        email_address: userInfo?.email,
      });
      setOrder(data);
      setShowCardModal(false);
      toast.success('Card payment confirmed!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Card payment failed');
    } finally {
      setPaying(false);
    }
  };

  const handleWalletSubmit = async (e) => {
    e.preventDefault();
    if (!walletNumber.trim() || !transactionId.trim()) {
      toast.error('Please enter both mobile number and transaction ID');
      return;
    }
    setPaying(true);
    try {
      const { data } = await API.put(`/orders/${id}/pay`, {
        walletNumber,
        transactionId,
      });
      setOrder(data);
      toast.success('Transaction submitted for verification!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit transaction');
    } finally {
      setPaying(false);
    }
  };

  if (loading) {
    return <div className="loader-wrap" style={{ minHeight: '60vh' }}><div className="loader" /></div>;
  }

  if (!order) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 24px' }}>
        <h2 style={{ fontFamily: 'Playfair Display', color: '#ffffff', marginBottom: 16 }}>Order Not Found</h2>
        <Link to="/orders" className="btn btn-primary">View My Orders</Link>
      </div>
    );
  }

  const activeStepIdx = order.status === 'Cancelled' ? -1 : STEPS.indexOf(order.status);
  const walletInfo = STORE_WALLETS[order.paymentMethod];

  return (
    <div className="section">
      <div className="container" style={{ maxWidth: 1050 }}>
        {/* Top bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, marginBottom: 28 }}>
          <div>
            <Link to="/orders" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--gold)', fontSize: 14, marginBottom: 8 }}>
              <FiArrowLeft /> Back to My Orders
            </Link>
            <h1 style={{ fontFamily: 'Playfair Display', color: '#ffffff', fontSize: 'clamp(1.6rem, 3vw, 2.2rem)' }}>
              Order #{order._id.slice(-8).toUpperCase()}
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: 13.5, marginTop: 4 }}>
              Placed on {new Date(order.createdAt).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' })}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <button className="btn btn-outline btn-sm" onClick={() => window.print()}>
              <FiPrinter /> Print Receipt
            </button>
            <Link to="/products" className="btn btn-primary btn-sm">Continue Shopping</Link>
          </div>
        </div>

        {/* Status Banner */}
        <div style={{
          background: 'rgba(15, 26, 46, 0.88)',
          border: '1px solid rgba(201, 168, 76, 0.28)',
          borderRadius: 16,
          padding: 24,
          marginBottom: 28,
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#ffffff', fontWeight: 600 }}>
              <FiCheckCircle color="var(--gold)" size={20} />
              <span>Order Confirmed — Status: <strong style={{ color: 'var(--gold)' }}>{order.status}</strong></span>
            </div>
            <span style={{
              padding: '4px 12px',
              borderRadius: 20,
              fontSize: 12,
              fontWeight: 700,
              background: order.isPaid ? 'rgba(16, 185, 129, 0.15)' : 'rgba(201, 168, 76, 0.15)',
              color: order.isPaid ? '#34d399' : 'var(--gold)',
              border: `1px solid ${order.isPaid ? 'rgba(16,185,129,0.4)' : 'rgba(201,168,76,0.4)'}`,
            }}>
              {order.isPaid
                ? `Paid (${new Date(order.paidAt).toLocaleDateString()})`
                : order.paymentResult?.transactionId
                ? 'Payment Submitted (Pending Verification)'
                : order.paymentMethod === 'COD'
                ? 'Cash on Delivery'
                : 'Payment Pending'}
            </span>
          </div>

          {order.status !== 'Cancelled' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
              {STEPS.map((stepName, idx) => {
                const reached = idx <= activeStepIdx;
                return (
                  <div key={stepName} style={{ textAlign: 'center' }}>
                    <div style={{
                      height: 6,
                      borderRadius: 3,
                      background: reached ? 'linear-gradient(90deg, #c9a84c, #e5c975)' : 'rgba(255,255,255,0.12)',
                      marginBottom: 8,
                    }} />
                    <span style={{ fontSize: 12, fontWeight: reached ? 700 : 400, color: reached ? 'var(--gold)' : 'rgba(255,255,255,0.45)' }}>
                      {stepName}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="checkout-grid">
          {/* Left column */}
          <div style={{ display: 'grid', gap: 24 }}>
            {/* Shipping */}
            <div className="checkout-form-section">
              <div className="checkout-section-title"><FiMapPin color="var(--gold)" /> Shipping Address</div>
              <div style={{ color: 'rgba(255,255,255,0.85)', fontSize: 14.5, lineHeight: 1.8 }}>
                <div><strong>{order.shippingAddress?.fullName}</strong> · {order.shippingAddress?.phone}</div>
                <div>{order.shippingAddress?.address}</div>
                <div>
                  {order.shippingAddress?.city}
                  {order.shippingAddress?.postalCode ? `, ${order.shippingAddress.postalCode}` : ''}, {order.shippingAddress?.country}
                </div>
              </div>
              <div style={{ marginTop: 12, fontSize: 13, color: order.isDelivered ? '#34d399' : 'rgba(255,255,255,0.6)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <FiTruck /> {order.isDelivered ? `Delivered on ${new Date(order.deliveredAt).toLocaleDateString()}` : 'Estimated delivery: 2–5 business days across Pakistan'}
              </div>
            </div>

            {/* Payment */}
            <div className="checkout-form-section">
              <div className="checkout-section-title"><FiCreditCard color="var(--gold)" /> Payment Information</div>
              <div style={{ color: 'rgba(255,255,255,0.85)', fontSize: 14.5, lineHeight: 1.8 }}>
                <div>Method: <strong style={{ color: 'var(--gold)' }}>{order.paymentMethod}</strong></div>
                {order.paymentResult?.transactionId && (
                  <div>Transaction ID: <code style={{ color: '#34d399' }}>{order.paymentResult.transactionId}</code></div>
                )}
                {order.paymentResult?.walletNumber && (
                  <div>Sender Mobile: {order.paymentResult.walletNumber}</div>
                )}
              </div>

              {/* Action for unpaid Card */}
              {!order.isPaid && order.paymentMethod === 'Card' && (
                <div style={{ marginTop: 16 }}>
                  <button className="btn btn-gold" onClick={handleCardPay} disabled={paying}>
                    <FiLock size={15} /> {paying ? 'Processing...' : `Pay Rs. ${order.totalPrice?.toLocaleString()} with Card`}
                  </button>
                </div>
              )}

              {/* Action for unpaid EasyPaisa / JazzCash without TID */}
              {!order.isPaid && walletInfo && !order.paymentResult?.transactionId && (
                <form onSubmit={handleWalletSubmit} style={{ marginTop: 16, padding: 16, borderRadius: 10, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(201,168,76,0.25)' }}>
                  <div style={{ fontSize: 13, color: 'var(--gold)', marginBottom: 8, fontWeight: 600 }}>
                    Send Rs. {order.totalPrice?.toLocaleString()} to {order.paymentMethod}: {walletInfo.number} ({walletInfo.title})
                  </div>
                  <div className="form-row">
                    <div className="input-group" style={{ marginBottom: 10 }}>
                      <label>Your {order.paymentMethod} Number *</label>
                      <input className="form-input" value={walletNumber} onChange={(e) => setWalletNumber(e.target.value)} placeholder="03XX-XXXXXXX" required />
                    </div>
                    <div className="input-group" style={{ marginBottom: 10 }}>
                      <label>Transaction ID (TID) *</label>
                      <input className="form-input" value={transactionId} onChange={(e) => setTransactionId(e.target.value)} placeholder="e.g. TID12345678" required />
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary btn-sm" disabled={paying}>
                    {paying ? 'Submitting...' : 'Submit Payment Details'}
                  </button>
                </form>
              )}
            </div>

            {/* Items */}
            <div className="checkout-form-section">
              <div className="checkout-section-title">Order Items ({order.orderItems.length})</div>
              <div style={{ display: 'grid', gap: 12 }}>
                {order.orderItems.map((item, idx) => (
                  <div key={idx} className="order-product-item">
                    <div className="order-product-img">
                      <img
                        src={getProductImage({ name: item.name, images: item.image ? [item.image] : [] })}
                        alt={item.name}
                        onError={(e) => { e.target.src = getProductImage({ name: item.name }, 1); }}
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      <Link to={`/product/${item.product}`} style={{ fontSize: 15, fontWeight: 600, color: '#ffffff' }}>
                        {item.name}
                      </Link>
                      <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.6)', marginTop: 2 }}>
                        {item.size && `Size: ${item.size}`} {item.color && `· Color: ${item.color}`} · Qty: {item.qty}
                      </div>
                    </div>
                    <div style={{ fontWeight: 700, color: 'var(--gold)' }}>
                      Rs. {(item.price * item.qty).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Summary */}
          <div className="order-summary-box" style={{ height: 'fit-content' }}>
            <div className="order-summary-title">Order Summary</div>
            <div className="order-summary-item">
              <span>Items Subtotal</span>
              <span>Rs. {order.itemsPrice?.toLocaleString()}</span>
            </div>
            <div className="order-summary-item">
              <span>Shipping</span>
              <span style={{ color: order.shippingPrice === 0 ? '#34d399' : 'inherit' }}>
                {order.shippingPrice === 0 ? 'FREE' : `Rs. ${order.shippingPrice?.toLocaleString()}`}
              </span>
            </div>
            <div style={{ height: 1, background: 'rgba(201, 168, 76, 0.25)', margin: '14px 0' }} />
            <div className="order-summary-item" style={{ fontSize: 18, fontWeight: 700, color: 'var(--gold)' }}>
              <span>Total</span>
              <span>Rs. {order.totalPrice?.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Sandbox Card Modal when Stripe live keys aren't set */}
      {showCardModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 10002,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
        }}>
          <div style={{
            background: '#0e1726', border: '1px solid rgba(201,168,76,0.4)', borderRadius: 16,
            padding: 28, maxWidth: 440, width: '100%', color: '#ffffff',
          }}>
            <h3 style={{ fontFamily: 'Playfair Display', color: 'var(--gold)', marginBottom: 8 }}>
              Card Payment Checkout
            </h3>
            <p style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.65)', marginBottom: 18 }}>
              Enter your Visa / MasterCard details to complete payment of Rs. {order.totalPrice?.toLocaleString()}.
            </p>
            <form onSubmit={handleSandboxCardSubmit}>
              <div className="input-group">
                <label>Cardholder Name</label>
                <input className="form-input" value={cardForm.name} onChange={(e) => setCardForm({ ...cardForm, name: e.target.value })} required placeholder="Muhammad Ali" />
              </div>
              <div className="input-group">
                <label>Card Number</label>
                <input className="form-input" value={cardForm.number} onChange={(e) => setCardForm({ ...cardForm, number: e.target.value })} required placeholder="4242 4242 4242 4242" maxLength={19} />
              </div>
              <div className="form-row">
                <div className="input-group">
                  <label>Expiry (MM/YY)</label>
                  <input className="form-input" value={cardForm.expiry} onChange={(e) => setCardForm({ ...cardForm, expiry: e.target.value })} required placeholder="12/28" maxLength={5} />
                </div>
                <div className="input-group">
                  <label>CVC</label>
                  <input className="form-input" value={cardForm.cvc} onChange={(e) => setCardForm({ ...cardForm, cvc: e.target.value })} required placeholder="123" maxLength={4} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowCardModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-gold" style={{ flex: 1 }} disabled={paying}>
                  {paying ? 'Confirming...' : `Pay Rs. ${order.totalPrice?.toLocaleString()}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderDetailPage;
