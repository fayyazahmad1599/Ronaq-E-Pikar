import React, { useState, useEffect } from 'react';
import API from '../api/axios';
import HeroVideo from '../components/HeroVideo';
import LuxuryWardrobe from '../components/LuxuryWardrobe';

const HomePage = () => {
  const [allProducts, setAllProducts] = useState([]);
  const [activeCategory, setActiveCategory] = useState('Men');
  const [loading, setLoading] = useState(true);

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

      {/* ===== OUR COLLECTION - ROYAL LUXURY WARDROBE (ALMARI) ===== */}
      <LuxuryWardrobe
        sectionId="our-collection"
        title="Our"
        titleAccent="Collection"
        eyebrow="ROYAL BOUTIQUE ATTIRE"
        subtitle="Experience our signature designer ensembles suspended in a royal walk-in wardrobe. Gently slide the rail or hover over any attire to inspect fine craft and cuts."
        products={allProducts}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        categoryOptions={[
          { label: "👔 Men's Wardrobe", value: 'Men' },
          { label: "👗 Women's Wardrobe", value: 'Women' },
        ]}
        loading={loading}
      />

      {/* ===== NEW ARRIVALS - ROYAL LUXURY WARDROBE (ALMARI) ===== */}
      {newArrivals.length > 0 && (
        <LuxuryWardrobe
          sectionId="new-arrivals"
          title="New"
          titleAccent="Arrivals"
          eyebrow="FRESH OFF THE ATELIER"
          subtitle="The latest additions to our exclusive boutique collection. Handcrafted luxury fabrics with timeless cuts."
          products={newArrivals}
          categoryOptions={[
            { label: '✨ All Arrivals', value: 'All' },
            { label: "👔 Men's", value: 'Men' },
            { label: "👗 Women's", value: 'Women' },
          ]}
          ctaText="Explore All New Arrivals"
          ctaLink="/products?newArrival=true"
          loading={loading}
        />
      )}
    </div>
  );
};

export default HomePage;
