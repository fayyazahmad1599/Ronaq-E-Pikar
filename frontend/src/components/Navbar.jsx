import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store/authSlice';
import CartSidebar from './CartSidebar';
import {
  FiShoppingBag, FiHeart, FiUser, FiSearch,
  FiMenu, FiX, FiChevronDown, FiLogOut
} from 'react-icons/fi';

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { userInfo } = useSelector((state) => state.auth);
  const cartItems = useSelector((state) => state.cart.cartItems);
  const cartCount = cartItems.reduce((acc, item) => acc + item.qty, 0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/products?keyword=${searchTerm}`);
      setSearchOpen(false);
      setSearchTerm('');
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  const collectionLinks = [
    { to: '/men', label: 'Men\'s Collection', icon: '👔' },
    { to: '/women', label: 'Women\'s Collection', icon: '👗' },
    { to: '/products?newArrival=true', label: 'New Arrivals', icon: '✨' },
    { to: '/products?sale=true', label: 'Sale', icon: '🏷️' },
  ];

  return (
    <>
      {/* Main Navbar */}
      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="navbar-inner">
          {/* Logo */}
          <Link to="/" className="nav-logo">
            <div className="logo-icon">R</div>
            <div className="logo-text">
              <div className="logo-name">RONAQ-E-PIKAR</div>
              <div className="logo-sub">Clothing</div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="nav-links">
            <Link to="/" className="nav-link">Home</Link>

            <div className="nav-item">
              <span className="nav-link" style={{ display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
                Collection <FiChevronDown size={14} />
              </span>
              <div className="nav-dropdown">
                {collectionLinks.map((link) => (
                  <Link key={link.to} to={link.to}>
                    <span>{link.icon}</span> {link.label}
                  </Link>
                ))}
              </div>
            </div>

            <Link to="/men" className="nav-link">Men</Link>
            <Link to="/women" className="nav-link">Women</Link>
            <Link to="/about" className="nav-link">About Us</Link>
            <Link to="/contact" className="nav-link">Contact Us</Link>
          </div>

          {/* Actions */}
          <div className="nav-actions">
            {/* Search */}
            <button className="nav-action-btn" onClick={() => setSearchOpen(!searchOpen)} title="Search">
              <FiSearch />
            </button>

            {/* Wishlist */}
            {userInfo && (
              <Link to="/wishlist" className="nav-action-btn" title="Wishlist">
                <FiHeart />
              </Link>
            )}

            {/* Cart */}
            <button className="nav-action-btn" onClick={() => setCartOpen(true)} title="Cart">
              <FiShoppingBag />
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </button>

            {/* User */}
            {userInfo ? (
              <div className="nav-item">
                <button className="nav-action-btn" title="Account">
                  <FiUser />
                </button>
                <div className="nav-dropdown" style={{ right: 0, left: 'auto', transform: 'none' }}>
                  <Link to="/profile">👤 My Profile</Link>
                  <Link to="/orders">📋 My Orders</Link>
                  {userInfo.isAdmin && <Link to="/admin">⚙️ Admin Panel</Link>}
                  <a onClick={handleLogout} style={{ cursor: 'pointer', color: '#ef4444' }}>
                    <FiLogOut size={14} /> Logout
                  </a>
                </div>
              </div>
            ) : (
              <Link to="/login" className="nav-action-btn" title="Login">
                <FiUser />
              </Link>
            )}

            {/* Hamburger */}
            <button className="hamburger" onClick={() => setMobileOpen(true)}>
              <span /><span /><span />
            </button>
          </div>
        </div>

        {/* Search Bar */}
        {searchOpen && (
          <div style={{
            position: 'absolute', top: '100%', left: 0, right: 0,
            background: 'white', padding: '16px 24px', borderTop: '1px solid var(--border)',
            boxShadow: 'var(--shadow-md)', zIndex: 100
          }}>
            <form onSubmit={handleSearch} style={{ display: 'flex', gap: 12, maxWidth: 600, margin: '0 auto' }}>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search for kurtas, suits, lawn, chiffon..."
                className="form-input"
                autoFocus
              />
              <button type="submit" className="btn btn-primary btn-sm">Search</button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setSearchOpen(false)}>
                <FiX />
              </button>
            </form>
          </div>
        )}
      </nav>

      {/* Cart Sidebar */}
      <CartSidebar open={cartOpen} onClose={() => setCartOpen(false)} />

      {/* Mobile Menu */}
      <div className={`mobile-menu ${mobileOpen ? 'open' : ''}`}>
        <div className="mobile-menu-overlay" onClick={() => setMobileOpen(false)} />
        <div className="mobile-menu-panel">
          <div className="mobile-menu-header">
            <div className="nav-logo">
              <div className="logo-icon">R</div>
              <div className="logo-text">
                <div className="logo-name" style={{ color: 'white' }}>RONAQ-E-PIKAR</div>
                <div className="logo-sub">Clothing</div>
              </div>
            </div>
            <button onClick={() => setMobileOpen(false)} style={{ color: 'white', fontSize: 24 }}>
              <FiX />
            </button>
          </div>
          <div className="mobile-menu-links">
            {[
              { to: '/', label: 'Home' },
              { to: '/men', label: "Men's Collection" },
              { to: '/women', label: "Women's Collection" },
              { to: '/products?newArrival=true', label: 'New Arrivals' },
              { to: '/products?sale=true', label: 'Sale 🏷️' },
              { to: '/about', label: 'About Us' },
              { to: '/contact', label: 'Contact Us' },
            ].map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="mobile-menu-link"
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            {userInfo ? (
              <>
                <Link to="/profile" className="mobile-menu-link" onClick={() => setMobileOpen(false)}>My Profile</Link>
                <Link to="/orders" className="mobile-menu-link" onClick={() => setMobileOpen(false)}>My Orders</Link>
                <a className="mobile-menu-link" style={{ color: '#ef4444', cursor: 'pointer' }} onClick={handleLogout}>Logout</a>
              </>
            ) : (
              <Link to="/login" className="mobile-menu-link" onClick={() => setMobileOpen(false)}>Login / Register</Link>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Navbar;
