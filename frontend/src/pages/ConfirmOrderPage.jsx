import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { FiCheckCircle, FiXCircle, FiPackage, FiShoppingBag } from 'react-icons/fi';
import RpLogo from '../components/RpLogo';

const ConfirmOrderPage = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const initialAction = searchParams.get('action');

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(token ? '' : 'Missing confirmation token.');

  useEffect(() => {
    if (!token) return undefined;
    let active = true;
    const loadOrder = async () => {
      try {
        const { data } = await API.get(`/orders/public-confirm/${id}?token=${encodeURIComponent(token)}`);
        if (active) setOrder(data);
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || 'Invalid or expired order confirmation link.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadOrder();
    return () => {
      active = false;
    };
  }, [id, token]);

  const handleAction = async (action) => {
    setSubmitting(true);
    try {
      const { data } = await API.post(`/orders/public-confirm/${id}`, { token, action });
      setOrder((prev) => ({
        ...prev,
        status: data.status,
        confirmation: data.confirmation,
      }));
      toast.success(
        action === 'confirm'
          ? 'Thank you! Your order has been confirmed.'
          : 'Your order has been cancelled.'
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update order');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="section">
        <div className="loader-wrap"><div className="loader" /></div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="section">
        <div className="container" style={{ maxWidth: 540, textAlign: 'center', padding: '60px 24px' }}>
          <FiXCircle size={52} color="#ef4444" style={{ marginBottom: 14 }} />
          <h2 style={{ fontFamily: 'Playfair Display', color: 'var(--navy)', marginBottom: 10 }}>
            Confirmation Link Unavailable
          </h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>{error}</p>
          <Link to="/" className="btn btn-primary">Return to Ronaq-e-Paikar</Link>
        </div>
      </div>
    );
  }

  const isConfirmed = order.status === 'Confirmed' || order.confirmation?.messageStatus === 'confirmed';
  const isCancelled = order.status === 'Cancelled' || order.confirmation?.messageStatus === 'cancelled';

  return (
    <div className="section" style={{ background: 'var(--bg-surface)', minHeight: '72vh' }}>
      <div className="container" style={{ maxWidth: 580 }}>
        <div
          style={{
            background: '#ffffff',
            borderRadius: 16,
            padding: '34px 28px',
            border: '1px solid var(--border-subtle)',
            boxShadow: 'var(--shadow-md)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: 12,
                background: 'var(--navy)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <RpLogo size={26} color="white" />
            </div>
            <div>
              <div style={{ fontFamily: 'Playfair Display', fontSize: '1.15rem', fontWeight: 700, color: 'var(--navy)' }}>
                RONAQ-E-PAIKAR CLOTHING
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Order Confirmation · #{order.shortId}
              </div>
            </div>
          </div>

          <p style={{ fontSize: 15, color: 'var(--text-dark)', marginBottom: 18 }}>
            Assalam o Alaikum <strong>{order.customerName}</strong>! Please review your order details below:
          </p>

          <div
            style={{
              background: '#f8fafc',
              borderRadius: 12,
              padding: 16,
              border: '1px solid var(--border-light)',
              marginBottom: 22,
            }}
          >
            {order.orderItems.map((item, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 13.5,
                  padding: '6px 0',
                  borderBottom: idx < order.orderItems.length - 1 ? '1px solid #e2e8f0' : 'none',
                }}
              >
                <span>
                  {item.name} × {item.qty} {item.size ? `(${item.size})` : ''}
                </span>
                <strong>Rs. {(item.price * item.qty).toLocaleString()}</strong>
              </div>
            ))}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginTop: 10,
                paddingTop: 10,
                borderTop: '1px dashed #cbd5e1',
                fontSize: 15,
                fontWeight: 700,
                color: 'var(--navy)',
              }}
            >
              <span>Total ({order.paymentMethod})</span>
              <span>Rs. {Number(order.totalPrice).toLocaleString()}</span>
            </div>
          </div>

          {isConfirmed ? (
            <div
              style={{
                background: 'rgba(16, 185, 129, 0.1)',
                border: '1px solid rgba(16, 185, 129, 0.35)',
                borderRadius: 12,
                padding: 18,
                textAlign: 'center',
              }}
            >
              <FiCheckCircle size={34} color="#059669" style={{ marginBottom: 8 }} />
              <div style={{ fontWeight: 700, color: '#065f46', fontSize: 16, marginBottom: 4 }}>
                Order #{order.shortId} Confirmed!
              </div>
              <div style={{ fontSize: 13, color: '#047857' }}>
                Thank you for confirming with Ronaq-e-Paikar Clothing. Our team will dispatch your order shortly.
              </div>
            </div>
          ) : isCancelled ? (
            <div
              style={{
                background: 'rgba(239, 68, 68, 0.08)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: 12,
                padding: 18,
                textAlign: 'center',
              }}
            >
              <FiXCircle size={34} color="#dc2626" style={{ marginBottom: 8 }} />
              <div style={{ fontWeight: 700, color: '#991b1b', fontSize: 16, marginBottom: 4 }}>
                Order #{order.shortId} Cancelled
              </div>
              <div style={{ fontSize: 13, color: '#b91c1c' }}>
                Your order has been cancelled as requested.
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button
                type="button"
                className="btn btn-primary btn-lg"
                disabled={submitting}
                onClick={() => handleAction('confirm')}
                style={{
                  background: initialAction === 'confirm' ? '#059669' : 'var(--navy)',
                  borderColor: initialAction === 'confirm' ? '#059669' : 'var(--navy)',
                  justifyContent: 'center',
                }}
              >
                <FiCheckCircle size={18} />
                {submitting ? 'Updating...' : 'Confirm my order'}
              </button>
              <button
                type="button"
                className="btn btn-outline"
                disabled={submitting}
                onClick={() => handleAction('cancel')}
                style={{ justifyContent: 'center', color: '#dc2626', borderColor: '#fca5a5' }}
              >
                <FiXCircle size={17} />
                Cancel my order
              </button>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 22 }}>
            <Link to={`/order/${order._id}`} style={{ fontSize: 13, color: 'var(--navy)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <FiPackage size={14} /> View Order Details
            </Link>
            <Link to="/products" style={{ fontSize: 13, color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <FiShoppingBag size={14} /> Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmOrderPage;
