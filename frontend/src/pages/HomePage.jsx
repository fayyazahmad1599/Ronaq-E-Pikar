import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import ProductCard from '../components/ProductCard';
import HeroVideo from '../components/HeroVideo';
import PromoBanner from '../components/PromoBanner';
import { FiArrowRight } from 'react-icons/fi';

const HERO_BG = 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80';
const MEN_IMG = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80';
const WOMEN_IMG = 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=600&q=80';
const NEW_IMG = 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=600&q=80';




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
      {/* ===== HERO VIDEO SHOWCASE ===== */}
      <HeroVideo />


      {/* ===== FEATURED PRODUCTS ===== */}
      <section className="section bg-white">
        <div className="container">
          <div className="section-header">
            <div className="label">Premium Fashion Collection</div>
            <h2>Our Collection</h2>
            <p>Timeless designs for every occasion. Premium quality. Just for you.</p>
          </div>

          {/* Category Filter Tabs */}
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginBottom: 28, flexWrap: 'wrap' }}>
            <button
              className={`btn btn-sm ${activeCategory === 'Men' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setActiveCategory('Men')}
              style={{ padding: '8px 22px', fontSize: '13.5px', fontWeight: 600, borderRadius: '24px' }}
            >
              👔 Men's Collection ({allProducts.filter(p => p.category === 'Men').length})
            </button>
            <button
              className={`btn btn-sm ${activeCategory === 'Women' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setActiveCategory('Women')}
              style={{ padding: '8px 22px', fontSize: '13.5px', fontWeight: 600, borderRadius: '24px' }}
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
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: 32 }}>
                <Link
                  to={activeCategory === 'Men' ? '/men' : '/women'}
                  className="btn btn-primary"
                >
                  Explore Complete {activeCategory === 'Men' ? "Men's" : "Women's"} Collection →
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* ===== PROMOTIONAL FULL-SIZE PICTURE BANNER (ADD TO CART) ===== */}
      <PromoBanner featuredProduct={allProducts.find((p) => p.name?.includes('Festive'))} />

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


    </div>
  );
};

export default HomePage;
