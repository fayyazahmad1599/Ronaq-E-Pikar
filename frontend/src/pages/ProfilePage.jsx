import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import API from '../api/axios';
import { setCredentials, logout } from '../store/authSlice';
import toast from 'react-hot-toast';
import { FiUser, FiPackage, FiHeart, FiLogOut } from 'react-icons/fi';
import ProductCard from '../components/ProductCard';

const ProfilePage = ({ initialTab = 'profile' }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { userInfo } = useSelector((state) => state.auth);
  const [activeTab, setActiveTab] = useState(initialTab);
  const [orders, setOrders] = useState([]);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: userInfo?.name || '',
    email: userInfo?.email || '',
    phone: userInfo?.phone || '',
    password: '',
    confirmPassword: '',
  });

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/orders/myorders');
      setOrders(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchWishlist = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/users/wishlist');
      setWishlistItems(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!userInfo) { navigate('/login'); return; }
    if (activeTab === 'orders') fetchOrders();
    if (activeTab === 'wishlist') fetchWishlist();
  }, [activeTab, userInfo, navigate, fetchOrders, fetchWishlist]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (form.password && form.password !== form.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    try {
      const { data } = await API.put('/users/profile', {
        name: form.name,
        email: form.email,
        phone: form.phone,
        ...(form.password && { password: form.password }),
      });
      dispatch(setCredentials({ ...data, token: userInfo.token }));
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const statusClass = {
    Pending: 'status-pending', Confirmed: 'status-confirmed', Processing: 'status-processing',
    Shipped: 'status-shipped', Delivered: 'status-delivered', Cancelled: 'status-cancelled',
  };

  const navItems = [
    { id: 'profile', label: 'My Profile', icon: <FiUser /> },
    { id: 'orders', label: 'My Orders', icon: <FiPackage /> },
    { id: 'wishlist', label: 'Wishlist', icon: <FiHeart /> },
  ];

  return (
    <div className="section">
      <div className="container">
        <div className="profile-grid">
          {/* Sidebar */}
          <div className="profile-sidebar">
            <div className="profile-avatar">{userInfo?.name?.[0]?.toUpperCase()}</div>
            <div style={{ fontFamily: 'Playfair Display', fontSize: '1.1rem', color: 'var(--text-heading)', fontWeight: 600 }}>{userInfo?.name}</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>{userInfo?.email}</div>
            {userInfo?.isAdmin && (
              <span style={{ fontSize: 11, background: 'var(--navy)', color: '#ffffff', fontWeight: 700, padding: '2px 10px', borderRadius: 20, marginTop: 8, display: 'inline-block' }}>Admin</span>
            )}
            <div className="profile-nav" style={{ marginTop: 24, borderTop: '1px solid var(--border-subtle)', paddingTop: 16 }}>
              {navItems.map((item) => (
                <button
                  key={item.id}
                  className={`profile-nav-link ${activeTab === item.id ? 'active' : ''}`}
                  onClick={() => setActiveTab(item.id)}
                  style={{ width: '100%', border: 'none', background: 'none', textAlign: 'left' }}
                >
                  {item.icon} {item.label}
                </button>
              ))}
              {userInfo?.isAdmin && (
                <Link to="/admin" className="profile-nav-link">⚙️ Admin Panel</Link>
              )}
              <button
                className="profile-nav-link"
                style={{ width: '100%', border: 'none', background: 'none', textAlign: 'left', color: '#ef4444' }}
                onClick={() => { dispatch(logout()); navigate('/'); }}
              >
                <FiLogOut /> Logout
              </button>
            </div>
          </div>

          {/* Content */}
          <div>
            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div style={{ background: 'var(--bg-card)', borderRadius: 16, padding: 32, border: '1px solid var(--border-subtle)', boxShadow: 'var(--shadow-sm)' }}>
                <h2 style={{ fontFamily: 'Playfair Display', color: 'var(--text-heading)', marginBottom: 24 }}>Edit Profile</h2>
                <form onSubmit={handleUpdateProfile}>
                  <div className="form-row">
                    <div className="input-group">
                      <label>Full Name</label>
                      <input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                    </div>
                    <div className="input-group">
                      <label>Phone Number</label>
                      <input className="form-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="03XX-XXXXXXX" />
                    </div>
                  </div>
                  <div className="input-group">
                    <label>Email Address</label>
                    <input type="email" className="form-input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                  </div>
                  <div style={{ height: 1, background: 'var(--border-subtle)', margin: '24px 0' }} />
                  <h3 style={{ fontFamily: 'Playfair Display', color: 'var(--text-heading)', marginBottom: 16, fontSize: '1.1rem' }}>Change Password</h3>
                  <div className="form-row">
                    <div className="input-group">
                      <label>New Password</label>
                      <input type="password" className="form-input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Leave blank to keep current" />
                    </div>
                    <div className="input-group">
                      <label>Confirm Password</label>
                      <input type="password" className="form-input" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} placeholder="Repeat new password" />
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary">Save Changes</button>
                </form>
              </div>
            )}

            {/* Orders Tab */}
            {activeTab === 'orders' && (
              <div>
                <h2 style={{ fontFamily: 'Playfair Display', color: 'var(--navy)', marginBottom: 24 }}>My Orders</h2>
                {loading ? (
                  <div className="loader-wrap"><div className="loader" /></div>
                ) : orders.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '60px 0' }}>
                    <div style={{ fontSize: 48, marginBottom: 16 }}>📦</div>
                    <h3 style={{ color: 'var(--navy)', marginBottom: 8 }}>No orders yet</h3>
                    <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>Start shopping to see your orders here</p>
                    <Link to="/" className="btn btn-primary">Start Shopping</Link>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gap: 16 }}>
                    {orders.map((order) => (
                      <div key={order._id} style={{
                        background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', boxShadow: 'var(--shadow-sm)',
                        borderRadius: 12, padding: 20,
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                          <div>
                            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>Order #{order._id.slice(-8).toUpperCase()}</div>
                            <div style={{ fontSize: 14, color: 'var(--text-heading)', fontWeight: 600 }}>{new Date(order.createdAt).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                          </div>
                          <span className={`order-status-badge ${statusClass[order.status]}`}>● {order.status}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>{order.orderItems.length} item(s) · {order.paymentMethod}</div>
                            <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-heading)', marginTop: 4 }}>Rs. {order.totalPrice?.toLocaleString()}</div>
                          </div>
                          <Link to={`/order/${order._id}`} className="btn btn-outline btn-sm">View Details</Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Wishlist Tab */}
            {activeTab === 'wishlist' && (
              <div>
                <h2 style={{ fontFamily: 'Playfair Display', color: 'var(--navy)', marginBottom: 24 }}>
                  My Wishlist ({wishlistItems.length})
                </h2>
                {loading ? (
                  <div className="loader-wrap"><div className="loader" /></div>
                ) : wishlistItems.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '60px 0' }}>
                    <div style={{ fontSize: 48, marginBottom: 16 }}>❤️</div>
                    <h3 style={{ color: 'var(--navy)', marginBottom: 8 }}>Your Wishlist is Empty</h3>
                    <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>Save your favorite items while shopping</p>
                    <Link to="/products" className="btn btn-primary">Browse Collection</Link>
                  </div>
                ) : (
                  <div className="collection-products-grid">
                    {wishlistItems.map((product, idx) => (
                      <ProductCard key={product._id} product={product} cardIndex={idx} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
