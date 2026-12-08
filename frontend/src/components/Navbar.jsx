import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store/authSlice';
import CartSidebar from './CartSidebar';
import RpLogo from './RpLogo';
import {
  FiShoppingBag, FiHeart, FiUser, FiSearch,
  FiX, FiLogOut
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
  const wishlistCount = userInfo?.wishlist?.length || 0;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    const onOpenCart = () => setCartOpen(true);
    window.addEventListener('scroll', onScroll);
    window.addEventListener('open-cart', onOpenCart);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('open-cart', onOpenCart);
    };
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

  return (
    <>
      {/* Main Navbar */}
      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="navbar-inner">
          {/* Logo */}
          <Link to="/" className="nav-logo">
            <div className="logo-icon">
              <RpLogo size={28} />
            </div>
            <div className="logo-text">
              <div className="logo-name">RONAQ-E-PIKAR</div>
              <div className="logo-sub">Clothing</div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="nav-links">
            <Link to="/" className="nav-link">HOME</Link>
            <Link to="/products?newArrival=true" className="nav-link">NEW ARRIVALS</Link>
            <Link to="/men" className="nav-link">MEN</Link>
            <Link to="/women" className="nav-link">WOMEN</Link>
            <Link to="/luxury" className="nav-link">LUXURY</Link>
            <Link to="/wedding-edit" className="nav-link">WEDDING EDIT</Link>
          </div>

          {/* Actions */}
          <div className="nav-actions">
            {userInfo?.isAdmin && (
              <Link
                to="/admin"
                className="btn btn-primary btn-sm"
                style={{ fontSize: 12, padding: '6px 12px' }}
              >
                Admin Panel
              </Link>
            )}

            {/* Search */}
            <button className="nav-action-btn" onClick={() => setSearchOpen(!searchOpen)} title="Search">
              <FiSearch />
            </button>

            {/* Wishlist */}
            {userInfo && (
              <Link to="/wishlist" className="nav-action-btn" title="My Wishlist">
                <FiHeart />
                {wishlistCount > 0 && <span className="cart-badge">{wishlistCount}</span>}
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
                  <div style={{
                    padding: '8px 16px',
                    borderBottom: '1px solid rgba(201, 168, 76, 0.2)',
                    fontSize: 12,
                    color: 'var(--gold)',
                    fontWeight: 600,
                  }}>
                    {userInfo.name} ({userInfo.isAdmin ? 'Admin' : 'User'})
                  </div>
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
            background: 'rgba(11, 20, 36, 0.98)', backdropFilter: 'blur(12px)',
            padding: '16px 24px', borderTop: '1px solid rgba(201, 168, 76, 0.25)',
            borderBottom: '1px solid rgba(201, 168, 76, 0.25)',
            boxShadow: '0 10px 30px rgba(0,0,0,0.7)', zIndex: 100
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
              <div className="logo-icon">
                <RpLogo size={24} />
              </div>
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
              { to: '/', label: 'HOME' },
              { to: '/products?newArrival=true', label: 'NEW ARRIVALS' },
              { to: '/men', label: 'MEN' },
              { to: '/women', label: 'WOMEN' },
              { to: '/luxury', label: 'LUXURY' },
              { to: '/wedding-edit', label: 'WEDDING EDIT' },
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
                {userInfo.isAdmin && (
                  <Link to="/admin" className="mobile-menu-link" style={{ color: 'var(--gold)' }} onClick={() => setMobileOpen(false)}>Admin Panel</Link>
                )}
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
