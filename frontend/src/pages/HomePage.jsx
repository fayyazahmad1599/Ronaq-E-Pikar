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
        const { data } = await API.get('/products?category=Women&pageSize=40');
        const womenProducts = (data.products || []).filter(
          (p) => p.category?.toLowerCase() !== 'men'
        );
        setAllProducts(womenProducts);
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
        title="New Arrival"
        titleAccent="Collection"
        eyebrow=""
        subtitle="Shop the latest women's arrivals before they sell out"
        products={allProducts}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        categoryOptions={[
          { label: 'New Arrival Collection', value: 'All' },
        ]}
        ctaText="Explore Complete Women's Wardrobe"
        ctaLink="/women"
        loading={loading}
      />

      {/* ===== MOST TRENDING SHOWCASE ===== */}
      {newArrivals.length > 0 && (
        <LuxuryWardrobe
          sectionId="most-trending"
          title="Most Trending"
          titleAccent="Collection"
          eyebrow=""
          subtitle="Discover the women's styles everyone is loving right now."
          products={newArrivals}
          categoryOptions={[
            { label: 'Most Trending Collection', value: 'All' },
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
