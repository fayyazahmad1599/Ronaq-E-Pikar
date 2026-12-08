import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiPhone, FiMail, FiMapPin, FiInstagram, FiFacebook } from 'react-icons/fi';
import API from '../api/axios';
import toast from 'react-hot-toast';

const ABOUT_1 = 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=800&q=80';
const ABOUT_2 = 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80';

const AboutPage = () => (
  <div>
    {/* Header */}
    <div style={{
      background: 'linear-gradient(135deg, var(--navy-dark), var(--navy))',
      padding: '100px 0 60px', textAlign: 'center', color: 'white',
    }}>
      <div className="container">
        <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 4, color: 'var(--gold)', marginBottom: 12, textTransform: 'uppercase' }}>About Ronaq-e-Pikar</div>
        <h1 style={{ fontFamily: 'Playfair Display', fontSize: 'clamp(2.5rem, 5vw, 4rem)', marginBottom: 16 }}>Our Story</h1>
        <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '1.1rem', maxWidth: 600, margin: '0 auto' }}>
          A passion for tradition. A vision for tomorrow.
        </p>
      </div>
    </div>

    {/* About Content */}
    <section className="section about-section">
      <div className="container">
        <div className="about-grid">
          <div className="about-images">
            <div className="about-img-main"><img src={ABOUT_1} alt="Store" /></div>
            <div className="about-img-sm"><img src={ABOUT_2} alt="Fashion" /></div>
            <div className="about-img-sm">
              <div style={{ background: 'var(--navy)', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 12 }}>
                <div style={{ textAlign: 'center', color: 'white', padding: 20 }}>
                  <div style={{ fontFamily: 'Playfair Display', fontSize: 48, color: 'var(--gold)', fontWeight: 700 }}>2+</div>
                  <div style={{ fontSize: 13, opacity: 0.8 }}>Years of Trust</div>
                </div>
              </div>
            </div>
          </div>
          <div className="about-content">
            <div className="label">Our Story</div>
            <h2>A Passion for Tradition,<br /><em style={{ color: 'var(--gold)', fontStyle: 'italic' }}>A Vision for Tomorrow</em></h2>
            <p>Ronaq-e-Pikar was founded with a simple idea — to celebrate our rich cultural heritage through modern, elegant, and high-quality clothing for both men and women.</p>
            <p>What started as a small dream has now become a growing brand, serving thousands of satisfied customers across Pakistan. We take pride in offering beautifully designed collections crafted with care, quality fabrics, and attention to detail.</p>
            <p>Our goal is to make traditional and contemporary fashion accessible to everyone — from everyday casuals to grand celebrations.</p>
            <div className="about-features">
              {[
                ['💎', 'Premium Quality', 'Finest fabrics & craftsmanship'],
                ['🌿', 'Timeless Designs', 'Tradition meets modern style'],
                ['👥', 'For Everyone', 'Fashion for men and women'],
                ['❤️', 'Your Trust', 'Our biggest inspiration'],
              ].map(([icon, title, desc]) => (
                <div key={title} className="about-feature">
                  <div className="about-feature-icon">{icon}</div>
                  <div>
                    <div className="about-feature-title">{title}</div>
                    <div className="about-feature-desc">{desc}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="stats-row">
              {[['10K+', 'Customers'], ['500+', 'Designs'], ['2+', 'Yrs'], ['100%', 'Satisfaction']].map(([n, l]) => (
                <div key={l} className="stat-item">
                  <div className="stat-number">{n}</div>
                  <div className="stat-label">{l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>

    {/* CTA */}
    <section style={{ background: 'rgba(15, 26, 46, 0.75)', padding: '60px 0', textAlign: 'center', borderTop: '1px solid rgba(201, 168, 76, 0.2)', borderBottom: '1px solid rgba(201, 168, 76, 0.2)' }}>
      <div className="container">
        <h2 style={{ fontFamily: 'Playfair Display', color: '#ffffff', marginBottom: 16 }}>Be Part of Our Story</h2>
        <p style={{ color: 'rgba(255, 255, 255, 0.7)', marginBottom: 32 }}>Explore our latest collections and experience the elegance of Ronaq-e-Pikar.</p>
        <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
          <Link to="/women" className="btn btn-primary btn-lg">Shop Women's</Link>
          <Link to="/men" className="btn btn-outline btn-lg">Shop Men's</Link>
        </div>
      </div>
    </section>
  </div>
);

// ===== CONTACT PAGE =====
export const ContactPage = () => {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    subject: 'Order Inquiry',
    message: '',
  });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const { data } = await API.post('/contact', form);
      toast.success(data.message || 'Message sent!');
      setForm({ name: '', phone: '', email: '', subject: 'Order Inquiry', message: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
    <div style={{ background: 'linear-gradient(135deg, var(--navy-dark), var(--navy))', padding: '100px 0 60px', textAlign: 'center', color: 'white' }}>
      <div className="container">
        <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 4, color: 'var(--gold)', marginBottom: 12, textTransform: 'uppercase' }}>Get in Touch</div>
        <h1 style={{ fontFamily: 'Playfair Display', fontSize: 'clamp(2.5rem, 5vw, 4rem)', marginBottom: 16 }}>Contact Us</h1>
        <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '1.1rem' }}>We'd love to hear from you</p>
      </div>
    </div>

    <section className="section">
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60 }}>
          {/* Contact Info */}
          <div>
            <h2 style={{ fontFamily: 'Playfair Display', color: '#ffffff', marginBottom: 24 }}>Visit Us</h2>
            <p style={{ color: 'rgba(255, 255, 255, 0.7)', marginBottom: 32, lineHeight: 1.8 }}>
              We're here to help! Reach out to us via phone, email, or visit our store.
            </p>
            {[
              { icon: <FiMapPin />, title: 'Our Location', desc: 'Shop # 12, Liberty Market, Lahore, Pakistan' },
              { icon: <FiPhone />, title: 'Phone Number', desc: '+92 300 1234567\n+92 42 35761234' },
              { icon: <FiMail />, title: 'Email Address', desc: 'info@ronaqepikar.com\nsupport@ronaqepikar.com' },
            ].map((item) => (
              <div key={item.title} style={{ display: 'flex', gap: 16, marginBottom: 24, padding: 20, background: 'rgba(15, 26, 46, 0.85)', border: '1px solid rgba(201, 168, 76, 0.22)', borderRadius: 12 }}>
                <div style={{ width: 48, height: 48, background: 'rgba(201, 168, 76, 0.15)', color: 'var(--gold)', border: '1px solid rgba(201, 168, 76, 0.3)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>
                  {item.icon}
                </div>
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--gold)', marginBottom: 4 }}>{item.title}</div>
                  <div style={{ fontSize: 14, color: 'rgba(255, 255, 255, 0.7)', whiteSpace: 'pre-line' }}>{item.desc}</div>
                </div>
              </div>
            ))}
            <div style={{ marginTop: 24 }}>
              <div style={{ fontWeight: 600, color: 'var(--gold)', marginBottom: 12 }}>Business Hours</div>
              <div style={{ fontSize: 14, color: 'rgba(255, 255, 255, 0.7)', lineHeight: 2 }}>
                Monday – Saturday: 10:00 AM – 8:00 PM<br />
                Sunday: 12:00 PM – 6:00 PM
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
              <a href="#" className="social-btn" style={{ background: 'rgba(15, 26, 46, 0.85)', color: 'var(--gold)', border: '1px solid rgba(201, 168, 76, 0.3)' }}><FiInstagram /></a>
              <a href="#" className="social-btn" style={{ background: 'rgba(15, 26, 46, 0.85)', color: 'var(--gold)', border: '1px solid rgba(201, 168, 76, 0.3)' }}><FiFacebook /></a>
            </div>
          </div>

          {/* Contact Form */}
          <div style={{ background: 'rgba(15, 26, 46, 0.85)', padding: 40, borderRadius: 20, border: '1px solid rgba(201, 168, 76, 0.25)', boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}>
            <h2 style={{ fontFamily: 'Playfair Display', color: '#ffffff', marginBottom: 24 }}>Send a Message</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="input-group"><label>Your Name *</label><input className="form-input" placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
                <div className="input-group"><label>Phone</label><input className="form-input" placeholder="03XX-XXXXXXX" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
              </div>
              <div className="input-group"><label>Email Address *</label><input type="email" className="form-input" placeholder="your@email.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
              <div className="input-group"><label>Subject</label>
                <select className="form-input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}>
                  <option>Order Inquiry</option>
                  <option>Return/Exchange</option>
                  <option>Product Question</option>
                  <option>General Inquiry</option>
                </select>
              </div>
              <div className="input-group"><label>Message *</label>
                <textarea className="form-input" rows={5} placeholder="How can we help you?" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
              </div>
              <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={sending}>
                {sending ? 'Sending...' : 'Send Message →'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  </div>
  );
};

export default AboutPage;
