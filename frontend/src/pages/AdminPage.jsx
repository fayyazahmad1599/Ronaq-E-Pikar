import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import API from '../api/axios';
import toast from 'react-hot-toast';
import RpLogo from '../components/RpLogo';
import { FiUsers, FiPackage, FiShoppingBag, FiDollarSign, FiPlus, FiEdit, FiTrash2, FiArrowLeft } from 'react-icons/fi';

const AdminPage = () => {
  const { userInfo } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '', description: '', price: '', originalPrice: '',
    category: 'Men', subCategory: 'Kurta', fabric: '',
    sizes: 'S,M,L,XL', colors: 'Navy Blue,White',
    countInStock: '10', isFeatured: false, isNewArrival: false, isSale: false,
  });

  useEffect(() => {
    if (!userInfo?.isAdmin) { navigate('/'); return; }
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'products' || activeTab === 'dashboard') {
        const { data } = await API.get('/products?pageSize=50');
        setProducts(data.products || []);
      }
      if (activeTab === 'orders' || activeTab === 'dashboard') {
        const { data } = await API.get('/orders');
        setOrders(data || []);
      }
      if (activeTab === 'users') {
        const { data } = await API.get('/users');
        setUsers(data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await API.delete(`/products/${id}`);
      setProducts(products.filter((p) => p._id !== id));
      toast.success('Product deleted');
    } catch {
      toast.error('Failed to delete product');
    }
  };

  const handleUpdateOrderStatus = async (orderId, status) => {
    try {
      await API.put(`/orders/${orderId}/status`, { status });
      setOrders(orders.map((o) => o._id === orderId ? { ...o, status } : o));
      toast.success('Order status updated');
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      await API.post('/products', {
        ...newProduct,
        price: Number(newProduct.price),
        originalPrice: Number(newProduct.originalPrice) || undefined,
        countInStock: Number(newProduct.countInStock),
        sizes: newProduct.sizes.split(',').map((s) => s.trim()),
        colors: newProduct.colors.split(',').map((c) => c.trim()),
      });
      toast.success('Product added!');
      setShowAddProduct(false);
      fetchData();
    } catch {
      toast.error('Failed to add product');
    }
  };

  const totalRevenue = orders.filter((o) => o.isPaid).reduce((sum, o) => sum + o.totalPrice, 0);
  const statusClass = { Pending: 'status-pending', Processing: 'status-processing', Shipped: 'status-shipped', Delivered: 'status-delivered', Cancelled: 'status-cancelled' };

  const navLinks = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'products', label: 'Products', icon: '👗' },
    { id: 'orders', label: 'Orders', icon: '📦' },
    { id: 'users', label: 'Users', icon: '👥' },
  ];

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <div className="admin-sidebar">
        <div className="admin-sidebar-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="logo-icon" style={{ width: 40, height: 40 }}>
              <RpLogo size={24} />
            </div>
            <div>
              <div className="logo-name" style={{ color: 'white', fontSize: 13 }}>RONAQ-E-PIKAR</div>
              <div style={{ fontSize: 10, color: 'var(--gold)', letterSpacing: 2 }}>ADMIN PANEL</div>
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
        {/* Dashboard */}
        {activeTab === 'dashboard' && (
          <>
            <div className="admin-header">
              <h1 className="admin-title">Dashboard</h1>
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Welcome back, {userInfo?.name}</span>
            </div>
            <div className="stats-cards">
              {[
                { icon: '💰', label: 'Total Revenue', value: `Rs. ${totalRevenue.toLocaleString()}`, color: '#d1fae5' },
                { icon: '📦', label: 'Total Orders', value: orders.length, color: '#dbeafe' },
                { icon: '👗', label: 'Total Products', value: products.length, color: '#f3e8ff' },
                { icon: '👥', label: 'Total Users', value: users.length || '—', color: '#fef3c7' },
              ].map((stat) => (
                <div key={stat.label} className="stat-card" style={{ borderLeft: `4px solid ${stat.color.replace('ff', 'aa')}` }}>
                  <div className="stat-card-icon">{stat.icon}</div>
                  <div className="stat-card-value">{stat.value}</div>
                  <div className="stat-card-label">{stat.label}</div>
                </div>
              ))}
            </div>
            {/* Recent Orders */}
            <div style={{ marginBottom: 32 }}>
              <h2 style={{ fontFamily: 'Playfair Display', color: 'var(--navy)', marginBottom: 20 }}>Recent Orders</h2>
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
                        <td>#{order._id.slice(-8).toUpperCase()}</td>
                        <td>{order.user?.name || 'N/A'}</td>
                        <td>Rs. {order.totalPrice?.toLocaleString()}</td>
                        <td>{order.paymentMethod}</td>
                        <td><span className={`order-status-badge ${statusClass[order.status]}`}>{order.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* Products */}
        {activeTab === 'products' && (
          <>
            <div className="admin-header">
              <h1 className="admin-title">Products ({products.length})</h1>
              <button className="btn btn-primary btn-sm" onClick={() => setShowAddProduct(true)}>
                <FiPlus /> Add Product
              </button>
            </div>

            {/* Add Product Form */}
            {showAddProduct && (
              <div style={{ background: 'rgba(15, 26, 46, 0.85)', borderRadius: 12, padding: 24, marginBottom: 24, border: '1px solid rgba(201, 168, 76, 0.25)' }}>
                <h3 style={{ fontFamily: 'Playfair Display', color: '#ffffff', marginBottom: 20 }}>Add New Product</h3>
                <form onSubmit={handleAddProduct}>
                  <div className="form-row">
                    <div className="input-group"><label>Product Name</label>
                      <input className="form-input" value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} required /></div>
                    <div className="input-group"><label>Price (Rs.)</label>
                      <input type="number" className="form-input" value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })} required /></div>
                  </div>
                  <div className="input-group"><label>Description</label>
                    <textarea className="form-input" rows={3} value={newProduct.description} onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })} required /></div>
                  <div className="form-row">
                    <div className="input-group"><label>Category</label>
                      <select className="form-input" value={newProduct.category} onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}>
                        <option>Men</option><option>Women</option><option>Accessories</option>
                      </select></div>
                    <div className="input-group"><label>Sub Category</label>
                      <select className="form-input" value={newProduct.subCategory} onChange={(e) => setNewProduct({ ...newProduct, subCategory: e.target.value })}>
                        {['Kurta', 'Shalwar Kameez', 'Waistcoat', 'Suit', 'Casual Wear', 'Lawn Suit', 'Chiffon', 'Formal', 'Stitched', 'Unstitched', 'Winter Collection', 'New Arrivals'].map((s) => <option key={s}>{s}</option>)}
                      </select></div>
                  </div>
                  <div className="form-row">
                    <div className="input-group"><label>Fabric</label>
                      <input className="form-input" value={newProduct.fabric} onChange={(e) => setNewProduct({ ...newProduct, fabric: e.target.value })} /></div>
                    <div className="input-group"><label>Stock Qty</label>
                      <input type="number" className="form-input" value={newProduct.countInStock} onChange={(e) => setNewProduct({ ...newProduct, countInStock: e.target.value })} /></div>
                  </div>
                  <div className="form-row">
                    <div className="input-group"><label>Sizes (comma separated)</label>
                      <input className="form-input" value={newProduct.sizes} onChange={(e) => setNewProduct({ ...newProduct, sizes: e.target.value })} placeholder="S,M,L,XL" /></div>
                    <div className="input-group"><label>Colors (comma separated)</label>
                      <input className="form-input" value={newProduct.colors} onChange={(e) => setNewProduct({ ...newProduct, colors: e.target.value })} placeholder="Navy Blue,White" /></div>
                  </div>
                  <div style={{ display: 'flex', gap: 20, marginBottom: 20 }}>
                    {['isFeatured', 'isNewArrival', 'isSale'].map((flag) => (
                      <label key={flag} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, cursor: 'pointer' }}>
                        <input type="checkbox" checked={newProduct[flag]} onChange={(e) => setNewProduct({ ...newProduct, [flag]: e.target.checked })} />
                        {flag === 'isFeatured' ? 'Featured' : flag === 'isNewArrival' ? 'New Arrival' : 'On Sale'}
                      </label>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: 12 }}>
                    <button type="submit" className="btn btn-primary">Add Product</button>
                    <button type="button" className="btn btn-outline" onClick={() => setShowAddProduct(false)}>Cancel</button>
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
                          <Link to={`/product/${p._id}`} className="table-action-btn btn-edit" title="View"><FiEdit size={14} /></Link>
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
        {activeTab === 'orders' && (
          <>
            <div className="admin-header">
              <h1 className="admin-title">Orders ({orders.length})</h1>
            </div>
            <div className="data-table">
              <table>
                <thead><tr><th>Order ID</th><th>Customer</th><th>Date</th><th>Amount</th><th>Payment</th><th>Status</th><th>Update</th></tr></thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order._id}>
                      <td>#{order._id.slice(-8).toUpperCase()}</td>
                      <td>{order.user?.name}</td>
                      <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                      <td>Rs. {order.totalPrice?.toLocaleString()}</td>
                      <td>{order.paymentMethod}</td>
                      <td><span className={`order-status-badge ${statusClass[order.status]}`}>{order.status}</span></td>
                      <td>
                        <select
                          className="sort-select"
                          value={order.status}
                          onChange={(e) => handleUpdateOrderStatus(order._id, e.target.value)}
                          style={{ padding: '6px 10px', fontSize: 12 }}
                        >
                          {['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((s) => <option key={s}>{s}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Users */}
        {activeTab === 'users' && (
          <>
            <div className="admin-header">
              <h1 className="admin-title">Users</h1>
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
      </div>
    </div>
  );
};

export default AdminPage;
