import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import API from '../api/axios';
import toast from 'react-hot-toast';
import RpLogo from '../components/RpLogo';
import {
  FiPlus,
  FiEdit,
  FiTrash2,
  FiArrowLeft,
  FiUpload,
  FiCheck,
  FiEye,
  FiCreditCard,
  FiShoppingBag,
  FiLayers,
  FiUsers,
  FiCalendar,
  FiUserCheck,
  FiActivity,
  FiMessageSquare,
  FiRefreshCw,
  FiExternalLink,
  FiCopy,
  FiX,
  FiCornerDownLeft,
  FiCheckCircle,
} from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';

const EMPTY_PRODUCT = {
  name: '',
  description: '',
  price: '',
  originalPrice: '',
  category: 'Women',
  subCategory: 'Lawn Suit',
  fabric: '',
  sizes: 'S,M,L,XL',
  colors: 'Navy Blue,White',
  images: '',
  countInStock: '10',
  isFeatured: false,
  isNewArrival: false,
  isSale: false,
};

const AdminPage = () => {
  const { userInfo } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [visitors, setVisitors] = useState([]);
  const [visitorStats, setVisitorStats] = useState({
    totalVisitors: 0,
    todayVisitors: 0,
    registeredVisitors: 0,
    guestVisitors: 0,
    totalVisits: 0,
  });
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [sendingOrderId, setSendingOrderId] = useState(null);
  const [checkingOrderId, setCheckingOrderId] = useState(null);
  const [waModal, setWaModal] = useState(null);
  const [simulatingReply, setSimulatingReply] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      if (activeTab === 'products' || activeTab === 'dashboard') {
        const { data } = await API.get('/products?pageSize=100');
        setProducts(data.products || []);
      }
      if (activeTab === 'orders' || activeTab === 'dashboard') {
        const { data } = await API.get('/orders');
        setOrders(data || []);
      }
      if (activeTab === 'users' || activeTab === 'dashboard') {
        const { data } = await API.get('/users');
        setUsers(data || []);
      }
      if (activeTab === 'inquiries') {
        const { data } = await API.get('/contact');
        setInquiries(data || []);
      }
      if (activeTab === 'visitors' || activeTab === 'dashboard') {
        const { data } = await API.get('/visitors');
        setVisitors(data.visitors || []);
        if (data.stats) setVisitorStats(data.stats);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    if (!userInfo?.isAdmin) {
      navigate('/');
      return;
    }
    fetchData();
  }, [activeTab, userInfo, navigate, fetchData]);

  // Poll orders every 5s while on orders/dashboard so customer WhatsApp confirmations show live
  useEffect(() => {
    if (!userInfo?.isAdmin || (activeTab !== 'orders' && activeTab !== 'dashboard')) {
      return undefined;
    }
    const timer = setInterval(async () => {
      try {
        const { data } = await API.get('/orders');
        setOrders(data || []);
      } catch {
        // silent background poll
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [activeTab, userInfo]);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    setUploading(true);
    try {
      const { data } = await API.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setProductForm((prev) => ({
        ...prev,
        images: prev.images ? `${prev.images}, ${data.url}` : data.url,
      }));
      toast.success('Image uploaded!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const openAddForm = () => {
    setEditingId(null);
    setProductForm(EMPTY_PRODUCT);
    setShowProductForm(true);
  };

  const openEditForm = (product) => {
    setEditingId(product._id);
    setProductForm({
      name: product.name || '',
      description: product.description || '',
      price: String(product.price || ''),
      originalPrice: product.originalPrice ? String(product.originalPrice) : '',
      category: product.category || 'Men',
      subCategory: product.subCategory || 'Kurta',
      fabric: product.fabric || '',
      sizes: (product.sizes || []).join(','),
      colors: (product.colors || []).join(','),
      images: (product.images || []).join(', '),
      countInStock: String(product.countInStock ?? 10),
      isFeatured: Boolean(product.isFeatured),
      isNewArrival: Boolean(product.isNewArrival),
      isSale: Boolean(product.isSale),
    });
    setShowProductForm(true);
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await API.delete(`/products/${id}`);
      setProducts((prev) => prev.filter((p) => p._id !== id));
      toast.success('Product deleted');
    } catch {
      toast.error('Failed to delete product');
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    const payload = {
      name: productForm.name,
      description: productForm.description,
      price: Number(productForm.price),
      originalPrice: Number(productForm.originalPrice) || undefined,
      category: productForm.category,
      subCategory: productForm.subCategory,
      fabric: productForm.fabric,
      countInStock: Number(productForm.countInStock),
      sizes: productForm.sizes.split(',').map((s) => s.trim()).filter(Boolean),
      colors: productForm.colors.split(',').map((c) => c.trim()).filter(Boolean),
      images: productForm.images.split(',').map((u) => u.trim()).filter(Boolean),
      isFeatured: productForm.isFeatured,
      isNewArrival: productForm.isNewArrival,
      isSale: productForm.isSale,
    };
    try {
      if (editingId) {
        await API.put(`/products/${editingId}`, payload);
        toast.success('Product updated!');
      } else {
        await API.post('/products', payload);
        toast.success('Product added!');
      }
      setShowProductForm(false);
      setEditingId(null);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product');
    }
  };

  const handleUpdateOrderStatus = async (orderId, status) => {
    try {
      const { data } = await API.put(`/orders/${orderId}/status`, { status });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? { ...o, status: data.status, isPaid: data.isPaid } : o)));
      toast.success('Order status updated');
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleSendConfirmation = async (order) => {
    setSendingOrderId(order._id);
    try {
      const { data } = await API.post(`/orders/${order._id}/send-confirmation`, {});
      setOrders((prev) => prev.map((o) => (o._id === order._id ? data.order : o)));
      setWaModal({
        order: data.order,
        preview: data.preview,
        deliveryMode: data.deliveryMode,
      });
      if (data.deliveryMode === 'whatsapp-cloud-api' || data.deliveryMode === 'twilio-whatsapp') {
        toast.success('WhatsApp confirmation message sent to customer!');
      } else if (data.deliveryMode === 'twilio-sms') {
        toast.success('SMS confirmation sent to customer!');
      } else {
        toast.success('Confirmation message ready — preview opened!');
      }
    } catch (err) {
      if (err.response?.data?.order) {
        setOrders((prev) =>
          prev.map((o) => (o._id === order._id ? err.response.data.order : o))
        );
      }
      toast.error(err.response?.data?.message || 'Failed to send confirmation');
    } finally {
      setSendingOrderId(null);
    }
  };

  const handleToggleWhatsApp = async (order) => {
    setCheckingOrderId(order._id);
    try {
      const nextVal = !order.confirmation?.hasWhatsApp;
      const { data } = await API.post(`/orders/${order._id}/check-whatsapp`, {
        hasWhatsApp: nextVal,
      });
      setOrders((prev) => prev.map((o) => (o._id === order._id ? data : o)));
      toast.success(
        data.confirmation?.hasWhatsApp
          ? 'Marked as WhatsApp available'
          : 'Marked as Non-WhatsApp (SMS fallback)'
      );
    } catch {
      toast.error('Failed to update WhatsApp status');
    } finally {
      setCheckingOrderId(null);
    }
  };

  const handleSimulateCustomerReply = async (orderId, action) => {
    setSimulatingReply(true);
    try {
      const { data } = await API.post(`/orders/${orderId}/simulate-reply`, { action });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data : o)));
      setWaModal((prev) => (prev ? { ...prev, order: data } : prev));
      toast.success(
        action === 'confirm'
          ? 'Customer confirmed order — Admin Panel updated!'
          : 'Customer cancelled order — Admin Panel updated!'
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to apply reply');
    } finally {
      setSimulatingReply(false);
    }
  };

  const handleMarkOrderPaid = async (orderId) => {
    try {
      const { data } = await API.put(`/orders/${orderId}/pay`, { status: 'Verified by Admin' });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? { ...o, isPaid: true, status: data.status } : o)));
      toast.success('Order marked as Paid');
    } catch {
      toast.error('Failed to mark order as paid');
    }
  };

  const handleUpdateInquiry = async (id, status) => {
    try {
      const { data } = await API.put(`/contact/${id}`, { status });
      setInquiries((prev) => prev.map((m) => (m._id === id ? data : m)));
      toast.success('Inquiry updated');
    } catch {
      toast.error('Failed to update inquiry');
    }
  };

  const totalRevenue = orders.filter((o) => o.isPaid).reduce((sum, o) => sum + o.totalPrice, 0);
  const statusClass = {
    Pending: 'status-pending',
    Confirmed: 'status-confirmed',
    Processing: 'status-processing',
    Shipped: 'status-shipped',
    Delivered: 'status-delivered',
    Cancelled: 'status-cancelled',
  };

  const renderChannelIndicator = (order) => {
    const hasWA = order.confirmation?.hasWhatsApp;
    const phone = order.confirmation?.phoneE164 || order.shippingAddress?.phone || 'N/A';
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        <span
          title={hasWA ? 'WhatsApp registered on this number' : 'No WhatsApp on this number — SMS fallback'}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            padding: '2px 7px',
            borderRadius: 999,
            fontSize: 11,
            fontWeight: 600,
            background: hasWA ? 'rgba(37, 211, 102, 0.14)' : 'rgba(15, 35, 66, 0.08)',
            color: hasWA ? '#15803d' : '#0f2342',
            border: `1px solid ${hasWA ? 'rgba(37, 211, 102, 0.4)' : 'rgba(15, 35, 66, 0.2)'}`,
          }}
        >
          {hasWA ? <FaWhatsapp size={13} color="#16a34a" /> : <FiMessageSquare size={12} color="#0f2342" />}
          {phone}
        </span>
        <button
          type="button"
          onClick={() => handleToggleWhatsApp(order)}
          disabled={checkingOrderId === order._id}
          title="Switch WhatsApp / SMS icon"
          style={{
            padding: 4,
            borderRadius: 6,
            color: 'var(--text-muted)',
            background: '#f1f5f9',
            display: 'inline-flex',
            alignItems: 'center',
          }}
        >
          <FiRefreshCw size={11} />
        </button>
      </div>
    );
  };

  const renderConfirmAction = (order) => {
    const hasWA = order.confirmation?.hasWhatsApp;
    const msgStatus = order.confirmation?.messageStatus || 'not_sent';
    const isBusy = sendingOrderId === order._id;

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 5, alignItems: 'flex-start' }}>
        <button
          type="button"
          disabled={isBusy}
          onClick={() => handleSendConfirmation(order)}
          className="btn btn-sm"
          style={{
            padding: '5px 10px',
            fontSize: 11.5,
            fontWeight: 600,
            borderRadius: 8,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            background: hasWA ? '#16a34a' : '#0f2342',
            color: '#ffffff',
            border: 'none',
          }}
        >
          {hasWA ? <FaWhatsapp size={14} /> : <FiMessageSquare size={13} />}
          {isBusy
            ? 'Sending...'
            : msgStatus === 'not_sent'
            ? hasWA
              ? 'WhatsApp Confirm'
              : 'SMS Confirm'
            : 'View / Resend'}
        </button>
        <span
          style={{
            fontSize: 10.5,
            fontWeight: 600,
            color:
              msgStatus === 'confirmed'
                ? '#047857'
                : msgStatus === 'cancelled'
                ? '#dc2626'
                : msgStatus === 'sent'
                ? '#b45309'
                : '#64748b',
          }}
        >
          {msgStatus === 'confirmed'
            ? '✅ Confirmed by customer'
            : msgStatus === 'cancelled'
            ? '❌ Cancelled by customer'
            : msgStatus === 'sent'
            ? '⏳ Sent · Awaiting reply'
            : msgStatus === 'failed'
            ? '⚠️ Delivery failed'
            : hasWA
            ? 'WhatsApp ready'
            : 'SMS only (no WhatsApp)'}
        </span>
      </div>
    );
  };

  const navLinks = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'products', label: 'Products', icon: '👗' },
    { id: 'orders', label: 'Orders', icon: '📦' },
    { id: 'users', label: 'Users', icon: '👥' },
    { id: 'visitors', label: 'Visitors', icon: '👀' },
    { id: 'inquiries', label: 'Inquiries', icon: '✉️' },
  ];

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <div className="admin-sidebar">
        <div className="admin-sidebar-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="logo-icon" style={{ width: 40, height: 40 }}>
              <RpLogo size={24} color="white" />
            </div>
            <div>
              <div className="logo-name" style={{ color: 'white', fontSize: 13 }}>RONAQ-E-PAIKAR</div>
              <div style={{ fontSize: 10, color: '#bfdbfe', letterSpacing: 2 }}>ADMIN PANEL</div>
            </div>
          </div>
        </div>
        <div className="admin-nav">
          {navLinks.map((link) => (
            <button
              key={link.id}
              className={`admin-nav-link ${activeTab === link.id ? 'active' : ''}`}
              onClick={() => setActiveTab(link.id)}
              style={{ width: '100%', border: 'none', textAlign: 'left' }}
            >
              <span className="icon">{link.icon}</span> {link.label}
            </button>
          ))}
          <div style={{ height: 1, background: 'rgba(255,255,255,0.1)', margin: '16px 0' }} />
          <Link to="/" className="admin-nav-link">
            <span className="icon"><FiArrowLeft /></span> Back to Site
          </Link>
        </div>
      </div>

      {/* Content */}
      <div className="admin-content">
        {loading && <div className="loader-wrap"><div className="loader" /></div>}

        {/* Dashboard */}
        {!loading && activeTab === 'dashboard' && (
          <>
            <div className="admin-header">
              <h1 className="admin-title">Dashboard</h1>
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Welcome back, {userInfo?.name}</span>
            </div>
            <div className="stats-cards stats-cards-5">
              {[
                { icon: <FiCreditCard size={18} />, label: 'Paid Revenue', value: `Rs. ${totalRevenue.toLocaleString()}`, sub: 'Completed payments' },
                { icon: <FiShoppingBag size={18} />, label: 'Total Orders', value: orders.length, sub: 'All customer orders' },
                { icon: <FiLayers size={18} />, label: 'Total Products', value: products.length, sub: 'Active catalog items' },
                { icon: <FiUsers size={18} />, label: 'Total Users', value: users.length, sub: 'Registered accounts' },
                { icon: <FiEye size={18} />, label: 'Website Visitors', value: visitorStats.totalVisitors, sub: 'Unique site visitors' },
              ].map((stat) => (
                <div key={stat.label} className="stat-card">
                  <div className="stat-card-top">
                    <span className="stat-card-label">{stat.label}</span>
                    <div className="stat-card-icon-badge">{stat.icon}</div>
                  </div>
                  <div className="stat-card-value">{stat.value}</div>
                  <div className="stat-card-sub">{stat.sub}</div>
                </div>
              ))}
            </div>
            {/* Recent Orders */}
            <div style={{ marginBottom: 32 }}>
              <h2 style={{ fontFamily: 'Playfair Display', color: 'var(--gold)', marginBottom: 20 }}>Recent Orders</h2>
              <div className="data-table">
                <table>
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Amount</th>
                      <th>Payment</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.slice(0, 5).map((order) => (
                      <tr key={order._id}>
                        <td><Link to={`/order/${order._id}`} style={{ color: 'var(--gold)' }}>#{order._id.slice(-8).toUpperCase()}</Link></td>
                        <td>
                          <div>{order.shippingAddress?.fullName || order.user?.name || 'N/A'}</div>
                          <div style={{ marginTop: 4 }}>{renderChannelIndicator(order)}</div>
                        </td>
                        <td>Rs. {order.totalPrice?.toLocaleString()}</td>
                        <td>{order.paymentMethod} {order.isPaid ? '✅' : '⏳'}</td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-start' }}>
                            <span className={`order-status-badge ${statusClass[order.status]}`}>{order.status}</span>
                            {renderConfirmAction(order)}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* Products */}
        {!loading && activeTab === 'products' && (
          <>
            <div className="admin-header">
              <h1 className="admin-title">Products ({products.length})</h1>
              <button className="btn btn-primary btn-sm" onClick={openAddForm}>
                <FiPlus /> Add Product
              </button>
            </div>

            {showProductForm && (
              <div style={{ background: '#ffffff', borderRadius: 12, padding: 24, marginBottom: 24, border: '1px solid #e2e8f0', boxShadow: 'var(--shadow-sm)' }}>
                <h3 style={{ fontFamily: 'Playfair Display', color: 'var(--navy)', marginBottom: 20 }}>
                  {editingId ? 'Edit Product' : 'Add New Product'}
                </h3>
                <form onSubmit={handleSaveProduct}>
                  <div className="form-row">
                    <div className="input-group"><label>Product Name *</label>
                      <input className="form-input" value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} required /></div>
                    <div className="input-group"><label>Price (Rs.) *</label>
                      <input type="number" className="form-input" value={productForm.price} onChange={(e) => setProductForm({ ...productForm, price: e.target.value })} required /></div>
                  </div>
                  <div className="form-row">
                    <div className="input-group"><label>Original Price (Rs. optional)</label>
                      <input type="number" className="form-input" value={productForm.originalPrice} onChange={(e) => setProductForm({ ...productForm, originalPrice: e.target.value })} /></div>
                    <div className="input-group"><label>Stock Qty *</label>
                      <input type="number" className="form-input" value={productForm.countInStock} onChange={(e) => setProductForm({ ...productForm, countInStock: e.target.value })} required /></div>
                  </div>
                  <div className="input-group"><label>Description *</label>
                    <textarea className="form-input" rows={3} value={productForm.description} onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} required /></div>
                  <div className="form-row">
                    <div className="input-group"><label>Category</label>
                      <select className="form-input" value={productForm.category} onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}>
                        <option>Men</option><option>Women</option><option>Accessories</option>
                      </select></div>
                    <div className="input-group"><label>Sub Category</label>
                      <select className="form-input" value={productForm.subCategory} onChange={(e) => setProductForm({ ...productForm, subCategory: e.target.value })}>
                        {['Kurta', 'Shalwar Kameez', 'Waistcoat', 'Suit', 'Casual Wear', 'Lawn Suit', 'Chiffon', 'Formal', 'Stitched', 'Unstitched', 'Winter Collection', 'New Arrivals', 'Accessories', 'Sale'].map((s) => <option key={s}>{s}</option>)}
                      </select></div>
                  </div>
                  <div className="form-row">
                    <div className="input-group"><label>Fabric</label>
                      <input className="form-input" value={productForm.fabric} onChange={(e) => setProductForm({ ...productForm, fabric: e.target.value })} /></div>
                    <div className="input-group"><label>Sizes (comma separated)</label>
                      <input className="form-input" value={productForm.sizes} onChange={(e) => setProductForm({ ...productForm, sizes: e.target.value })} placeholder="S,M,L,XL" /></div>
                  </div>
                  <div className="input-group"><label>Colors (comma separated)</label>
                    <input className="form-input" value={productForm.colors} onChange={(e) => setProductForm({ ...productForm, colors: e.target.value })} placeholder="Navy Blue,White" /></div>
                  <div className="input-group">
                    <label>Product Image URL(s) or Upload</label>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                      <input
                        className="form-input"
                        value={productForm.images}
                        onChange={(e) => setProductForm({ ...productForm, images: e.target.value })}
                        placeholder="https://... or /uploads/image.jpg (comma separated)"
                      />
                      <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer', whiteSpace: 'nowrap' }}>
                        <FiUpload size={14} /> {uploading ? 'Uploading...' : 'Upload'}
                        <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} disabled={uploading} />
                      </label>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 20, marginBottom: 20 }}>
                    {['isFeatured', 'isNewArrival', 'isSale'].map((flag) => (
                      <label key={flag} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, cursor: 'pointer' }}>
                        <input type="checkbox" checked={productForm[flag]} onChange={(e) => setProductForm({ ...productForm, [flag]: e.target.checked })} />
                        {flag === 'isFeatured' ? 'Featured' : flag === 'isNewArrival' ? 'New Arrival' : 'On Sale'}
                      </label>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: 12 }}>
                    <button type="submit" className="btn btn-primary">{editingId ? 'Save Changes' : 'Add Product'}</button>
                    <button type="button" className="btn btn-outline" onClick={() => setShowProductForm(false)}>Cancel</button>
                  </div>
                </form>
              </div>
            )}

            <div className="data-table">
              <table>
                <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Featured</th><th>Actions</th></tr></thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p._id}>
                      <td><div style={{ fontWeight: 500 }}>{p.name}</div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{p.subCategory}</div></td>
                      <td>{p.category}</td>
                      <td>Rs. {p.price?.toLocaleString()}</td>
                      <td>{p.countInStock}</td>
                      <td>{p.isFeatured ? '✅' : '—'}</td>
                      <td>
                        <div className="table-actions">
                          <Link to={`/product/${p._id}`} className="table-action-btn btn-edit" title="View"><FiEye size={14} /></Link>
                          <button className="table-action-btn btn-edit" onClick={() => openEditForm(p)} title="Edit"><FiEdit size={14} /></button>
                          <button className="table-action-btn btn-delete" onClick={() => handleDeleteProduct(p._id)} title="Delete"><FiTrash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Orders */}
        {!loading && activeTab === 'orders' && (
          <>
            <div className="admin-header">
              <h1 className="admin-title">Orders ({orders.length})</h1>
              <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                Auto-syncs every 5s when customers confirm on WhatsApp or SMS
              </span>
            </div>
            <div className="data-table">
              <table>
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer & Phone</th>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Payment</th>
                    <th>Status</th>
                    <th>Confirmation</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order._id}>
                      <td><Link to={`/order/${order._id}`} style={{ color: 'var(--gold)' }}>#{order._id.slice(-8).toUpperCase()}</Link></td>
                      <td>
                        <div style={{ fontWeight: 500, marginBottom: 4 }}>
                          {order.shippingAddress?.fullName || order.user?.name || 'N/A'}
                        </div>
                        {renderChannelIndicator(order)}
                      </td>
                      <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                      <td>Rs. {order.totalPrice?.toLocaleString()}</td>
                      <td>
                        <div>{order.paymentMethod} · {order.isPaid ? <span style={{ color: '#059669' }}>Paid</span> : <span style={{ color: 'var(--gold)' }}>Unpaid</span>}</div>
                        {order.paymentResult?.transactionId && (
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>TID: {order.paymentResult.transactionId}</div>
                        )}
                      </td>
                      <td><span className={`order-status-badge ${statusClass[order.status]}`}>{order.status}</span></td>
                      <td>{renderConfirmAction(order)}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                          <select
                            className="sort-select"
                            value={order.status}
                            onChange={(e) => handleUpdateOrderStatus(order._id, e.target.value)}
                            style={{ padding: '6px 10px', fontSize: 12 }}
                          >
                            {['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((s) => <option key={s}>{s}</option>)}
                          </select>
                          {!order.isPaid && (
                            <button
                              className="btn btn-primary btn-sm"
                              style={{ padding: '5px 8px', fontSize: 11 }}
                              onClick={() => handleMarkOrderPaid(order._id)}
                              title="Mark as Paid"
                            >
                              <FiCheck size={12} /> Paid
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Users */}
        {!loading && activeTab === 'users' && (
          <>
            <div className="admin-header">
              <h1 className="admin-title">Users ({users.length})</h1>
            </div>
            <div className="data-table">
              <table>
                <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Joined</th></tr></thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td>{u.name}</td>
                      <td>{u.email}</td>
                      <td>{u.phone || '—'}</td>
                      <td>{u.isAdmin ? <span className="badge badge-featured">Admin</span> : 'Customer'}</td>
                      <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Visitors */}
        {!loading && activeTab === 'visitors' && (
          <>
            <div className="admin-header">
              <h1 className="admin-title">Website Visitors ({visitorStats.totalVisitors})</h1>
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                Includes both guest visitors and logged-in customers
              </span>
            </div>
            <div className="stats-cards" style={{ marginBottom: 24 }}>
              {[
                { icon: <FiEye size={18} />, label: 'Unique Visitors', value: visitorStats.totalVisitors, sub: 'Total tracked' },
                { icon: <FiCalendar size={18} />, label: "Today's Visitors", value: visitorStats.todayVisitors, sub: 'Active today' },
                { icon: <FiUserCheck size={18} />, label: 'Guest Visitors', value: visitorStats.guestVisitors, sub: 'Browsing guests' },
                { icon: <FiActivity size={18} />, label: 'Total Visits', value: visitorStats.totalVisits, sub: 'Cumulative sessions' },
              ].map((stat) => (
                <div key={stat.label} className="stat-card">
                  <div className="stat-card-top">
                    <span className="stat-card-label">{stat.label}</span>
                    <div className="stat-card-icon-badge">{stat.icon}</div>
                  </div>
                  <div className="stat-card-value">{stat.value}</div>
                  <div className="stat-card-sub">{stat.sub}</div>
                </div>
              ))}
            </div>
            <div className="data-table">
              <table>
                <thead>
                  <tr>
                    <th>Visitor</th>
                    <th>Type</th>
                    <th>Device / Browser</th>
                    <th>Last Page</th>
                    <th>Pages Viewed</th>
                    <th>Visits</th>
                    <th>Last Seen</th>
                  </tr>
                </thead>
                <tbody>
                  {visitors.length === 0 ? (
                    <tr><td colSpan={7} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>No visitors recorded yet.</td></tr>
                  ) : visitors.map((v) => (
                    <tr key={v._id}>
                      <td>
                        {v.user ? (
                          <div>
                            <div style={{ fontWeight: 600, color: 'var(--navy)' }}>{v.user.name}</div>
                            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{v.user.email}</div>
                          </div>
                        ) : (
                          <div>
                            <div style={{ fontWeight: 500, color: 'var(--navy)' }}>Guest Visitor</div>
                            <div style={{ fontSize: 11, color: 'var(--text-light)' }}>ID: {v.visitorId.slice(0, 10)}...</div>
                          </div>
                        )}
                      </td>
                      <td>
                        {v.user
                          ? <span className="badge badge-featured">Registered</span>
                          : <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Guest</span>}
                      </td>
                      <td>{v.device} · {v.browser}</td>
                      <td><code style={{ color: 'var(--gold)', fontSize: 12 }}>{v.lastPage}</code></td>
                      <td>{v.pagesVisited?.length || 1}</td>
                      <td>{v.visitCount}</td>
                      <td>{new Date(v.lastVisitAt).toLocaleString('en-PK', { dateStyle: 'short', timeStyle: 'short' })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Inquiries */}
        {!loading && activeTab === 'inquiries' && (
          <>
            <div className="admin-header">
              <h1 className="admin-title">Customer Inquiries ({inquiries.length})</h1>
            </div>
            <div className="data-table">
              <table>
                <thead><tr><th>Name</th><th>Contact</th><th>Subject</th><th>Message</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  {inquiries.length === 0 ? (
                    <tr><td colSpan={6} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>No customer inquiries yet.</td></tr>
                  ) : inquiries.map((m) => (
                    <tr key={m._id}>
                      <td>{m.name}</td>
                      <td><div>{m.email}</div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{m.phone}</div></td>
                      <td>{m.subject}</td>
                      <td style={{ maxWidth: 280 }}>{m.message}</td>
                      <td><span className="badge badge-featured">{m.status}</span></td>
                      <td>
                        <select
                          className="sort-select"
                          value={m.status}
                          onChange={(e) => handleUpdateInquiry(m._id, e.target.value)}
                          style={{ padding: '6px 10px', fontSize: 12 }}
                        >
                          {['New', 'Read', 'Resolved'].map((s) => <option key={s}>{s}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* WhatsApp / SMS Ronaq-e-Pikar Order Confirmation Preview Modal */}
      {waModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(9, 23, 46, 0.6)',
            backdropFilter: 'blur(4px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
          onClick={() => setWaModal(null)}
        >
          <div
            style={{
              width: 'min(420px, 100%)',
              background: '#efeae2',
              borderRadius: 18,
              overflow: 'hidden',
              boxShadow: '0 24px 60px rgba(0,0,0,0.35)',
              border: '1px solid rgba(255,255,255,0.2)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* WhatsApp Header */}
            <div
              style={{
                background: '#ffffff',
                padding: '12px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: '1px solid #e2e8f0',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <img
                  src="/images/logo.png"
                  alt="Ronaq-e-Paikar Clothing"
                  style={{ width: 34, height: 34, borderRadius: '50%', objectFit: 'cover', border: '1px solid #cbd5e1' }}
                />
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14, color: '#0f2342' }}>
                    Ronaq-e-Paikar Clothing
                  </div>
                  <div style={{ fontSize: 11, color: '#64748b' }}>
                    Official Business Account · Pakistan
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setWaModal(null)}
                style={{ padding: 6, color: '#475569', borderRadius: 8 }}
                aria-label="Close modal"
              >
                <FiX size={18} />
              </button>
            </div>

            {/* Chat Body */}
            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
              {/* Brand Card Header inside Chat */}
              <div
                style={{
                  background: '#ffffff',
                  borderRadius: 14,
                  padding: '14px 16px',
                  textAlign: 'center',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
                }}
              >
                <img
                  src="/images/logo.png"
                  alt="Ronaq-e-Paikar"
                  style={{ width: 54, height: 54, objectFit: 'contain', margin: '0 auto 6px' }}
                />
                <div style={{ fontWeight: 700, fontSize: 14, color: '#0f2342' }}>Ronaq-e-Paikar Clothing</div>
                <div style={{ fontSize: 11.5, color: '#64748b' }}>
                  Phone number from Pakistan · Couture &amp; Pret
                </div>
              </div>

              {/* Interactive Message Bubble */}
              <div
                style={{
                  maxWidth: '90%',
                  background: '#ffffff',
                  borderRadius: 12,
                  overflow: 'hidden',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                }}
              >
                <div style={{ padding: '12px 14px 8px', fontSize: 13.5, color: '#111827', whiteSpace: 'pre-line', lineHeight: 1.48 }}>
                  {waModal.preview?.bodyText}
                  <div style={{ textAlign: 'right', fontSize: 10.5, color: '#6b7280', marginTop: 4 }}>
                    {waModal.order.confirmation?.sentAt
                      ? new Date(waModal.order.confirmation.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                      : 'Just now'}
                  </div>
                </div>

                <div style={{ borderTop: '1px solid #e5e7eb' }}>
                  <button
                    type="button"
                    disabled={simulatingReply || waModal.order.confirmation?.messageStatus === 'confirmed'}
                    onClick={() => handleSimulateCustomerReply(waModal.order._id, 'confirm')}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 7,
                      fontSize: 13.5,
                      fontWeight: 600,
                      color:
                        waModal.order.confirmation?.messageStatus === 'confirmed'
                          ? '#9ca3af'
                          : '#047857',
                      borderBottom: '1px solid #e5e7eb',
                      background: '#ffffff',
                    }}
                  >
                    <FiCornerDownLeft size={14} /> Confirm my order
                  </button>
                  <button
                    type="button"
                    disabled={simulatingReply || waModal.order.confirmation?.messageStatus === 'cancelled'}
                    onClick={() => handleSimulateCustomerReply(waModal.order._id, 'cancel')}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 7,
                      fontSize: 13.5,
                      fontWeight: 600,
                      color:
                        waModal.order.confirmation?.messageStatus === 'cancelled'
                          ? '#9ca3af'
                          : '#047857',
                      background: '#ffffff',
                    }}
                  >
                    <FiCornerDownLeft size={14} /> Cancel my order
                  </button>
                </div>
              </div>

              {/* Outgoing Customer Reply Bubble once Confirmed / Cancelled */}
              {(waModal.order.confirmation?.messageStatus === 'confirmed' ||
                waModal.order.confirmation?.messageStatus === 'cancelled') && (
                <div
                  style={{
                    alignSelf: 'flex-end',
                    maxWidth: '82%',
                    background: '#d9fdd3',
                    borderRadius: 12,
                    padding: '8px 12px',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                    fontSize: 13,
                    color: '#111827',
                  }}
                >
                  <div
                    style={{
                      borderLeft: '3px solid #0f2342',
                      paddingLeft: 8,
                      marginBottom: 6,
                      fontSize: 11.5,
                      color: '#374151',
                    }}
                  >
                    <div style={{ fontWeight: 700, color: '#0f2342' }}>Ronaq-e-Paikar Clothing</div>
                    <div>Assalam o Alaikum {waModal.preview?.customerName}! We&apos;ve received your order #{waModal.preview?.shortId}...</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                    <span style={{ fontWeight: 500 }}>
                      {waModal.order.confirmation?.customerReply || 'Confirm my order'}
                    </span>
                    <span style={{ fontSize: 10, color: '#0284c7', display: 'inline-flex', alignItems: 'center', gap: 2 }}>
                      <FiCheckCircle size={11} />
                      {waModal.order.confirmation?.respondedAt
                        ? new Date(waModal.order.confirmation.respondedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        : 'Just now'}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Controls */}
            <div
              style={{
                background: '#ffffff',
                padding: '12px 14px',
                borderTop: '1px solid #e2e8f0',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ fontSize: 11, color: '#64748b', textAlign: 'center' }}>
                {waModal.deliveryMode === 'preview'
                  ? 'Tap "Confirm my order" above to test live Admin Panel update, or send via WhatsApp Web:'
                  : `Delivered via ${waModal.deliveryMode}`}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {waModal.preview?.whatsappDeepLink && (
                  <a
                    href={waModal.preview.whatsappDeepLink}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-sm"
                    style={{
                      flex: 1,
                      justifyContent: 'center',
                      background: '#16a34a',
                      color: '#ffffff',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: 12,
                      padding: '8px 10px',
                      borderRadius: 8,
                    }}
                  >
                    <FaWhatsapp size={14} /> Open WhatsApp <FiExternalLink size={12} />
                  </a>
                )}
                {waModal.preview?.confirmUrl && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    style={{
                      flex: 1,
                      justifyContent: 'center',
                      fontSize: 12,
                      padding: '8px 10px',
                      borderRadius: 8,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                    onClick={() => {
                      navigator.clipboard?.writeText(waModal.preview.confirmUrl);
                      toast.success('Customer confirmation link copied!');
                    }}
                  >
                    <FiCopy size={13} /> Copy Confirm Link
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPage;
