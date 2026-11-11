import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import ProductCard from '../components/ProductCard';
import { FiArrowRight, FiStar, FiTruck, FiRefreshCw, FiShield, FiHeadphones } from 'react-icons/fi';

const HERO_BG = 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80';
const MEN_IMG = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80';
const WOMEN_IMG = 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=600&q=80';
const NEW_IMG = 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=600&q=80';
const ABOUT_1 = 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=800&q=80';
const ABOUT_2 = 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=400&q=80';
const ABOUT_3 = 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=400&q=80';

const features = [
  { icon: <FiTruck size={22} />, title: 'Free Shipping', desc: 'On orders above Rs. 5,000' },
  { icon: <FiRefreshCw size={22} />, title: 'Easy Returns', desc: '7-day hassle-free returns' },
  { icon: <FiShield size={22} />, title: 'Secure Payment', desc: '100% safe & trusted' },
  { icon: <FiHeadphones size={22} />, title: 'Dedicated Support', desc: "We're here to help" },
];

const testimonials = [
  { name: 'Ayesha Khan', city: 'Lahore', rating: 5, text: 'Absolutely love the quality! The embroidered lawn suit I ordered was even more beautiful in person. Will definitely be ordering again!' },
  { name: 'Bilal Ahmed', city: 'Karachi', rating: 5, text: 'The kurta shalwar fit perfectly and the fabric quality is exceptional. Delivery was also super fast. Highly recommended!' },
  { name: 'Sana Malik', city: 'Islamabad', rating: 5, text: 'Ronaq-e-Pikar has become my go-to for all formal occasions. The chiffon collection is breathtaking. Top notch craftsmanship!' },
];

const HomePage = () => {
  const [allProducts, setAllProducts] = useState([]);
  const [activeCategory, setActiveCategory] = useState('Men');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const newArrivals = allProducts.filter((p) => p.isNewArrival);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await API.get('/products?pageSize=24');
        setAllProducts(data.products || []);
      } catch (err) {
        console.error('Error fetching products:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  return (
    <div>
      {/* ===== HERO ===== */}
      <section className="hero">
        <div className="hero-bg" />
        <div className="hero-pattern" />
        <div className="hero-inner">
          <div className="hero-content animate-fadeInUp">
            <div className="hero-label">Tradition Meets Modern Elegance</div>
            <h1 className="hero-title">
              Timeless Fashion<br />
              for <em>Every You</em>
            </h1>
            <p className="hero-desc">
              Discover premium unstitched & stitched collections for men and women.
              Crafted with tradition, designed for today.
            </p>
            <div className="hero-buttons">
              <Link to="/women" className="btn btn-gold btn-lg">
                Women's Collection <FiArrowRight />
              </Link>
              <Link to="/men" className="btn btn-outline-gold btn-lg">
                Men's Collection
              </Link>
            </div>
            <div className="hero-stats">
              <div>
                <div className="hero-stat-number">10K+</div>
                <div className="hero-stat-label">Happy Customers</div>
              </div>
              <div>
                <div className="hero-stat-number">500+</div>
                <div className="hero-stat-label">Unique Designs</div>
              </div>
              <div>
                <div className="hero-stat-number">2+</div>
                <div className="hero-stat-label">Years of Trust</div>
              </div>
              <div>
                <div className="hero-stat-number">100%</div>
                <div className="hero-stat-label">Satisfaction</div>
              </div>
            </div>
          </div>
          <div className="hero-images">
            <div className="hero-img-main">
              <img src={WOMEN_IMG} alt="Women's Fashion" />
              <div className="hero-img-badge">
                <div className="badge-text">Style & Elegance</div>
                <div className="badge-sub">Women's Collection</div>
              </div>
            </div>
            <div className="hero-img-side">
              <img src={MEN_IMG} alt="Men's Fashion" />
            </div>
            <div className="hero-img-side">
              <img src={NEW_IMG} alt="New Arrivals" />
            </div>
          </div>
        </div>
      </section>

      {/* ===== FEATURES BAR ===== */}
      <div className="features-bar">
        <div className="container">
          <div className="features-grid">
            {features.map((f, i) => (
              <div key={i} className="feature-item">
                <div className="feature-icon">{f.icon}</div>
                <div>
                  <div className="feature-title">{f.title}</div>
                  <div className="feature-desc">{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ===== CATEGORIES ===== */}
      <section className="section categories">
        <div className="container">
          <div className="section-header">
            <div className="label">Featured Collections</div>
            <h2>Shop by Category</h2>
            <p>Explore our latest styles for men and women</p>
          </div>
          <div className="categories-grid">
            <Link to="/men" className="category-card">
              <div className="category-card-img">
                <img src={MEN_IMG} alt="Men's Collection" />
              </div>
              <div className="category-card-overlay">
                <div className="category-card-label">Men Collection</div>
                <h3 className="category-card-title">Men's Collection</h3>
                <p className="category-card-desc">Classic styles. Modern fit. Designed for the modern man.</p>
                <span className="btn btn-gold btn-sm">Shop Now →</span>
              </div>
            </Link>
            <Link to="/women" className="category-card">
              <div className="category-card-img">
                <img src={WOMEN_IMG} alt="Women's Collection" />
              </div>
              <div className="category-card-overlay">
                <div className="category-card-label">Women Collection</div>
                <h3 className="category-card-title">Women's Collection</h3>
                <p className="category-card-desc">Grace in every thread. Designed for the modern woman.</p>
                <span className="btn btn-gold btn-sm">Shop Now →</span>
              </div>
            </Link>
            <Link to="/products?newArrival=true" className="category-card">
              <div className="category-card-img">
                <img src={NEW_IMG} alt="New Arrivals" />
              </div>
              <div className="category-card-overlay">
                <div className="category-card-label">Fresh & New</div>
                <h3 className="category-card-title">New Arrivals</h3>
                <p className="category-card-desc">Discover the latest additions to our exclusive collection.</p>
                <span className="btn btn-gold btn-sm">View All →</span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* ===== FEATURED PRODUCTS ===== */}
      <section className="section bg-white">
        <div className="container">
          <div className="section-header">
            <div className="label">Premium Fashion Collection</div>
            <h2>Our Collection</h2>
            <p>Timeless designs for every occasion. Premium quality. Just for you.</p>
          </div>

          {/* Category Filter Tabs */}
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', marginBottom: 40, flexWrap: 'wrap' }}>
            <button
              className={`btn btn-sm ${activeCategory === 'Men' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setActiveCategory('Men')}
              style={{ padding: '12px 28px', fontSize: '15.5px', fontWeight: 700, borderRadius: '30px' }}
            >
              👔 Men's Collection ({allProducts.filter(p => p.category === 'Men').length})
            </button>
            <button
              className={`btn btn-sm ${activeCategory === 'Women' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setActiveCategory('Women')}
              style={{ padding: '12px 28px', fontSize: '15.5px', fontWeight: 700, borderRadius: '30px' }}
            >
              👗 Women's Collection ({allProducts.filter(p => p.category === 'Women').length})
            </button>
          </div>

          {loading ? (
            <div className="loader-wrap"><div className="loader" /></div>
          ) : (
            <>
              <div className="products-grid">
                {allProducts
                  .filter((p) => p.category === activeCategory)
                  .map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: 48 }}>
                <Link
                  to={activeCategory === 'Men' ? '/men' : '/women'}
                  className="btn btn-primary btn-lg"
                >
                  Explore Complete {activeCategory === 'Men' ? "Men's" : "Women's"} Collection →
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* ===== ABOUT SECTION ===== */}
      <section className="section about-section">
        <div className="container">
          <div className="about-grid">
            <div className="about-images">
              <div className="about-img-main">
                <img src={ABOUT_1} alt="Ronaq-e-Pikar Store" />
              </div>
              <div className="about-img-sm">
                <img src={ABOUT_2} alt="Premium Fabrics" />
              </div>
              <div className="about-img-sm">
                <img src={ABOUT_3} alt="Clothing Collection" />
              </div>
            </div>
            <div className="about-content">
              <div className="label">About Ronaq-e-Pikar</div>
              <h2>More Than Clothing,<br />It's a Journey of <em style={{ fontStyle: 'italic', color: 'var(--gold)' }}>Elegance</em></h2>
              <p>
                At Ronaq-e-Pikar, we believe fashion is not just about what you wear,
                but how it makes you feel. Our mission is to bring elegance, comfort,
                and tradition together for everyone.
              </p>
              <p>
                What started as a small dream has now become a growing brand, serving
                thousands of satisfied customers across Pakistan. We take pride in
                offering beautifully designed collections crafted with care, quality fabrics,
                and attention to detail.
              </p>
              <div className="about-features">
                <div className="about-feature">
                  <div className="about-feature-icon">💎</div>
                  <div>
                    <div className="about-feature-title">Premium Quality</div>
                    <div className="about-feature-desc">Finest fabrics & craftsmanship</div>
                  </div>
                </div>
                <div className="about-feature">
                  <div className="about-feature-icon">🌿</div>
                  <div>
                    <div className="about-feature-title">Timeless Designs</div>
                    <div className="about-feature-desc">Tradition meets modern style</div>
                  </div>
                </div>
                <div className="about-feature">
                  <div className="about-feature-icon">👥</div>
                  <div>
                    <div className="about-feature-title">For Everyone</div>
                    <div className="about-feature-desc">Fashion for men and women</div>
                  </div>
                </div>
                <div className="about-feature">
                  <div className="about-feature-icon">❤️</div>
                  <div>
                    <div className="about-feature-title">Your Trust</div>
                    <div className="about-feature-desc">Our biggest inspiration</div>
                  </div>
                </div>
              </div>
              <div className="stats-row">
                {[['10K+', 'Happy Customers'], ['500+', 'Unique Designs'], ['2+', 'Yrs of Trust'], ['100%', 'Satisfaction']].map(([num, lbl]) => (
                  <div key={lbl} className="stat-item">
                    <div className="stat-number">{num}</div>
                    <div className="stat-label">{lbl}</div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 32 }}>
                <Link to="/about" className="btn btn-primary">Our Story <FiArrowRight /></Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== NEW ARRIVALS ===== */}
      {newArrivals.length > 0 && (
        <section className="section" style={{ background: 'var(--cream)' }}>
          <div className="container">
            <div className="section-header">
              <div className="label">Fresh & New</div>
              <h2>New Arrivals</h2>
              <p>The latest additions to our exclusive collection</p>
            </div>
            <div className="products-grid">
              {newArrivals.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
            <div style={{ textAlign: 'center', marginTop: 40 }}>
              <Link to="/products?newArrival=true" className="btn btn-outline btn-lg">
                View All New Arrivals <FiArrowRight />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ===== TESTIMONIALS ===== */}
      <section className="section testimonials">
        <div className="container">
          <div className="section-header">
            <div className="label">Style Lines Here</div>
            <h2>What Our Customers Say</h2>
            <p>Real stories from our beloved customers across Pakistan</p>
          </div>
          <div className="testimonials-grid">
            {testimonials.map((t, i) => (
              <div key={i} className="testimonial-card">
                <div className="testimonial-stars">
                  {Array(t.rating).fill(0).map((_, si) => <FiStar key={si} fill="var(--gold)" />)}
                </div>
                <p className="testimonial-text">"{t.text}"</p>
                <div className="testimonial-author">
                  <div className="testimonial-avatar">{t.name[0]}</div>
                  <div>
                    <div className="testimonial-name">{t.name}</div>
                    <div className="testimonial-city">{t.city}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== BANNER CTA ===== */}
      <section style={{
        background: 'linear-gradient(135deg, var(--navy-dark) 0%, var(--navy) 50%, #1e3a5f 100%)',
        padding: '80px 0',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', inset: 0,
          background: 'radial-gradient(circle at 30% 50%, rgba(201,168,76,0.1) 0%, transparent 60%)',
        }} />
        <div className="container" style={{ textAlign: 'center', position: 'relative', zIndex: 2 }}>
          <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 4, textTransform: 'uppercase', color: 'var(--gold)', marginBottom: 16 }}>
            Exclusive Offer
          </div>
          <h2 style={{ fontFamily: 'Playfair Display', fontSize: 'clamp(2rem, 4vw, 3rem)', color: 'white', marginBottom: 20 }}>
            Get Free Shipping on<br />Orders Above Rs. 5,000
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '1rem', marginBottom: 40, maxWidth: 480, margin: '0 auto 40px' }}>
            Shop our premium collection and enjoy nationwide free delivery. Limited time offer!
          </p>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/women" className="btn btn-gold btn-lg">Shop Women's →</Link>
            <Link to="/men" className="btn btn-white btn-lg">Shop Men's →</Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
