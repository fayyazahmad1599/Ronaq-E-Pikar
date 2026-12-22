import React from 'react';
import { Link } from 'react-router-dom';
import { FiInstagram, FiFacebook, FiYoutube, FiPhone, FiMail, FiMapPin } from 'react-icons/fi';
import { FaWhatsapp, FaTiktok } from 'react-icons/fa';
import RpLogo from './RpLogo';
import API from '../api/axios';
import toast from 'react-hot-toast';

const CURRENT_YEAR = new Date().getFullYear();

const Footer = () => {
  const [email, setEmail] = React.useState('');
  const [subscribing, setSubscribing] = React.useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribing(true);
    try {
      const { data } = await API.post('/newsletter', { email });
      toast.success(data.message || 'Subscribed!');
      setEmail('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Subscription failed');
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="container">
          <div className="footer-grid">
            {/* Brand & Compact Newsletter */}
            <div>
              <div className="nav-logo footer-brand" style={{ marginBottom: 8 }}>
                <div className="logo-icon" style={{ width: 38, height: 38 }}>
                  <RpLogo size={22} color="white" />
                </div>
                <div className="logo-text">
                  <div className="logo-name">RONAQ-E-PAIKAR</div>
                  <div className="logo-sub">Clothing</div>
                </div>
              </div>
              <p className="footer-desc">
                Timeless Pakistani women&apos;s couture crafted with fine fabrics for every occasion.
              </p>
              <form className="newsletter-input-wrap" onSubmit={handleSubscribe}>
                <input
                  type="email"
                  placeholder="Subscribe with your email"
                  className="newsletter-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <button type="submit" className="newsletter-btn" disabled={subscribing}>
                  {subscribing ? '...' : 'Join'}
                </button>
              </form>
            </div>

            {/* Shop */}
            <div>
              <div className="footer-col-title">Shop</div>
              <div className="footer-links">
                <Link to="/women" className="footer-link">Women&apos;s Collection</Link>
                <Link to="/luxury" className="footer-link">Luxury Collection</Link>
                <Link to="/wedding-edit" className="footer-link">Wedding Edit</Link>
                <Link to="/products?newArrival=true" className="footer-link">New Arrivals</Link>
                <Link to="/products?sale=true" className="footer-link">Sale</Link>
              </div>
            </div>

            {/* Support */}
            <div>
              <div className="footer-col-title">Support</div>
              <div className="footer-links">
                <Link to="/about" className="footer-link">About Us</Link>
                <Link to="/contact" className="footer-link">Contact Us</Link>
                <Link to="/size-guide" className="footer-link">Size Guide</Link>
                <Link to="/return-policy" className="footer-link">Returns &amp; Shipping</Link>
              </div>
            </div>

            {/* Contact & Social */}
            <div>
              <div className="footer-col-title">Connect</div>
              <div className="footer-contact-item">
                <FiMapPin className="footer-contact-icon" />
                <div className="footer-contact-text">Liberty Market, Lahore</div>
              </div>
              <div className="footer-contact-item">
                <FiPhone className="footer-contact-icon" />
                <div className="footer-contact-text">+92 300 1234567</div>
              </div>
              <div className="footer-contact-item">
                <FiMail className="footer-contact-icon" />
                <div className="footer-contact-text">info@ronaqepikar.com</div>
              </div>
              <div className="footer-social" style={{ marginTop: 10 }}>
                <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="social-btn" aria-label="Instagram"><FiInstagram /></a>
                <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="social-btn" aria-label="Facebook"><FiFacebook /></a>
                <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" className="social-btn" aria-label="YouTube"><FiYoutube /></a>
                <a href="https://tiktok.com" target="_blank" rel="noopener noreferrer" className="social-btn" aria-label="TikTok" title="Follow on TikTok"><FaTiktok /></a>
                <a
                  href="https://wa.me/923001234567"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-btn"
                  aria-label="WhatsApp"
                  title="Chat on WhatsApp"
                >
                  <FaWhatsapp />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Compact Bottom Bar */}
      <div className="footer-bottom">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <span>© {CURRENT_YEAR} Ronaq-e-Paikar Clothing. All rights reserved.</span>
          <div className="footer-bottom-links">
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/shipping-policy">Shipping Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
