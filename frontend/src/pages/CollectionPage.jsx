import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import API from '../api/axios';
import ProductCard from '../components/ProductCard';

const WOMEN_IMG = 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200&q=80';

const CollectionPage = ({ category }) => {
  const [searchParams] = useSearchParams();
  const rawCategory = category || searchParams.get('category') || 'All';
  const currentCategory = rawCategory.toLowerCase() === 'men' ? 'Women' : rawCategory;
  const isWomen = currentCategory === 'Women';
  const isLuxury = currentCategory === 'Luxury';
  const isWedding = currentCategory === 'Wedding Edit';

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const keywordFilter = searchParams.get('keyword') || (isLuxury ? 'Collection' : isWedding ? 'Festive' : '');
      const subCatFilter = searchParams.get('subCategory') || '';
      const categoryQuery = currentCategory === 'Accessories' ? 'Accessories' : 'Women';
      const params = new URLSearchParams({
        category: categoryQuery,
        ...(keywordFilter && { keyword: keywordFilter }),
        ...(subCatFilter && { subCategory: subCatFilter }),
        ...(searchParams.get('newArrival') && { newArrival: 'true' }),
        ...(searchParams.get('featured') && { featured: 'true' }),
        ...(searchParams.get('sale') && { sale: 'true' }),
        pageSize: 24,
        pageNumber: 1,
      });
      const { data } = await API.get(`/products?${params}`);
      const femaleProducts = (data.products || []).filter(
        (p) => p.category?.toLowerCase() !== 'men'
      );
      setProducts(femaleProducts);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [currentCategory, isLuxury, isWedding, searchParams]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return (
    <div>
      {/* Collection Header */}
      <div className="collection-header" style={{ borderRadius: 0, marginBottom: 0 }}>
        <div className="collection-header-bg" />
        <div
          className="collection-header-overlay"
          style={{
            backgroundImage: `url(${WOMEN_IMG})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            opacity: 0.25,
          }}
        />
        <div className="collection-header-content">
          <div className="label">
            {isWomen ? 'WOMEN COLLECTION' : isLuxury ? 'LUXURY COLLECTION' : isWedding ? 'THE WEDDING EDIT' : 'WOMEN COLLECTIONS'}
          </div>
          <h1>
            {isWomen ? "Women's Fashion" : isLuxury ? 'Luxury Pret & Formals' : isWedding ? 'Wedding & Festive Edit' : "Women's Collection"}
          </h1>
          <p>
            {isWomen
              ? 'Grace in every thread. Premium lawn, chiffon & festive dresses.'
              : isLuxury
              ? 'Exquisite craftsmanship, hand-embellished details and royal aesthetics.'
              : isWedding
              ? "Bridal and festive women's couture tailored for unforgettable celebrations."
              : "Discover premium women's clothing collections crafted for elegance and comfort."}
          </p>
        </div>
        <div style={{
          position: 'absolute', right: 60, bottom: 28, textAlign: 'right',
          fontFamily: 'Cormorant Garamond, serif', fontStyle: 'italic',
          fontSize: 'clamp(1.5rem, 3vw, 2.5rem)', color: 'rgba(255,255,255,0.6)',
          lineHeight: 1.3,
        }}>
          {'Elegant\nStylish\nYou'}
        </div>
      </div>

      <div className="section-sm">
        <div className="container">
          {loading ? (
            <div className="loader-wrap"><div className="loader" /></div>
          ) : products.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0' }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
              <h3 style={{ color: 'var(--navy)', marginBottom: 8 }}>No products found</h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>Check back soon for new arrivals</p>
            </div>
          ) : (
            <div className="collection-products-grid">
              {products.map((product, idx) => (
                <ProductCard key={product._id} product={product} cardIndex={idx} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CollectionPage;
