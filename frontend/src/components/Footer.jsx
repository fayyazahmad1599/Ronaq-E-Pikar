import React from 'react';
import { Link } from 'react-router-dom';
import { FiInstagram, FiFacebook, FiTwitter, FiYoutube, FiPhone, FiMail, FiMapPin } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import RpLogo from './RpLogo';

const Footer = () => {
  const [email, setEmail] = React.useState('');

  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="container">
          <div className="footer-grid">
            {/* Brand */}
            <div>
              <div className="nav-logo footer-brand" style={{ marginBottom: 10 }}>
                <div className="logo-icon" style={{ width: 40, height: 40 }}>
                  <RpLogo size={24} />
                </div>
                <div className="logo-text">
                  <div className="logo-name">RONAQ-E-PIKAR</div>
                  <div className="logo-sub">Clothing</div>
                </div>
              </div>
              <p className="footer-desc">
                Tradition meets modern elegance. Crafted with the finest fabrics and dedicated
                craftsmanship for men and women across Pakistan.
              </p>
              <div className="footer-social">
                <a href="#" className="social-btn"><FiInstagram /></a>
                <a href="#" className="social-btn"><FiFacebook /></a>
                <a href="#" className="social-btn"><FiTwitter /></a>
                <a href="#" className="social-btn"><FiYoutube /></a>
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
              <div className="footer-newsletter" style={{ marginTop: 14 }}>
                <div className="footer-col-title">Newsletter</div>
                <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', marginBottom: 6 }}>
                  Get updates on new arrivals & exclusive offers
                </p>
                <div className="newsletter-input-wrap">
                  <input
                    type="email"
                    placeholder="Your email address"
                    className="newsletter-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <button className="newsletter-btn">Subscribe</button>
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <div className="footer-col-title">Collections</div>
              <div className="footer-links">
                <Link to="/men" className="footer-link">→ Men's Collection</Link>
                <Link to="/women" className="footer-link">→ Women's Collection</Link>
                <Link to="/products?newArrival=true" className="footer-link">→ New Arrivals</Link>
                <Link to="/products?featured=true" className="footer-link">→ Featured</Link>
                <Link to="/products?sale=true" className="footer-link">→ Sale</Link>
                <Link to="/products?subCategory=Stitched" className="footer-link">→ Stitched</Link>
                <Link to="/products?subCategory=Unstitched" className="footer-link">→ Unstitched</Link>
              </div>
            </div>

            {/* Info */}
            <div>
              <div className="footer-col-title">Information</div>
              <div className="footer-links">
                <Link to="/about" className="footer-link">→ About Us</Link>
                <Link to="/contact" className="footer-link">→ Contact Us</Link>
                <a href="#" className="footer-link">→ Size Guide</a>
                <a href="#" className="footer-link">→ Fabric Guide</a>
                <a href="#" className="footer-link">→ Shipping Policy</a>
                <a href="#" className="footer-link">→ Return Policy</a>
                <a href="#" className="footer-link">→ Privacy Policy</a>
              </div>
            </div>

            {/* Contact */}
            <div>
              <div className="footer-col-title">Contact Us</div>
              <div className="footer-contact-item">
                <FiMapPin className="footer-contact-icon" />
                <div className="footer-contact-text">Shop # 12, Liberty Market, Lahore, Pakistan</div>
              </div>
              <div className="footer-contact-item">
                <FiPhone className="footer-contact-icon" />
                <div className="footer-contact-text">+92 300 1234567<br />+92 42 35761234</div>
              </div>
              <div className="footer-contact-item">
                <FaWhatsapp className="footer-contact-icon" />
                <div className="footer-contact-text">
                  <a
                    href="https://wa.me/923001234567"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: 'inherit', textDecoration: 'none' }}
                  >
                    +92 300 1234567 (WhatsApp)
                  </a>
                </div>
              </div>
              <div className="footer-contact-item">
                <FiMail className="footer-contact-icon" />
                <div className="footer-contact-text">info@ronaqepikar.com<br />support@ronaqepikar.com</div>
              </div>
              <div style={{ marginTop: 10 }}>
                <div className="footer-col-title" style={{ marginBottom: 6 }}>Business Hours</div>
                <div className="footer-contact-text">Mon - Sat: 10:00 AM – 8:00 PM</div>
                <div className="footer-contact-text">Sunday: 12:00 PM – 6:00 PM</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom */}
      <div className="footer-bottom">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <span>© 2024 Ronaq-e-Pikar Clothing. All rights reserved.</span>
          <div className="footer-bottom-links">
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <a href="#">Sitemap</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
