import React, { useState, useEffect } from 'react';
import API from '../api/axios';
import HeroCarousel from '../components/HeroCarousel';
import LuxuryWardrobe from '../components/LuxuryWardrobe';

const HomePage = () => {
  const [allProducts, setAllProducts] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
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
      {/* ===== ROUNDED HERO CAROUSEL SHOWCASE ===== */}
      <HeroCarousel />

      {/* ===== NEW ARRIVALS SHOWCASE ===== */}
      <LuxuryWardrobe
        sectionId="new-arrivals"
        title="New"
        titleAccent="Arrivals"
        eyebrow=""
        subtitle="Shop the latest arrivals before they sell out"
        products={allProducts}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        categoryOptions={[
          { label: "Collection", value: 'All' },
          { label: "Men's Wardrobe", value: 'Men' },
          { label: "Women's Wardrobe", value: 'Women' },
        ]}
        loading={loading}
      />

      {/* ===== MOST TRENDING SHOWCASE ===== */}
      {newArrivals.length > 0 && (
        <LuxuryWardrobe
          sectionId="most-trending"
          title="MOST"
          titleAccent="TRENDING"
          eyebrow=""
          subtitle="Discover the styles everyone is loving right now."
          products={newArrivals}
          categoryOptions={[
            { label: "Collection", value: 'All' },
            { label: "Men's", value: 'Men' },
            { label: "Women's", value: 'Women' },
          ]}
          ctaText="Explore Most Trending"
          ctaLink="/products?newArrival=true"
          loading={loading}
        />
      )}
    </div>
  );
};

export default HomePage;
