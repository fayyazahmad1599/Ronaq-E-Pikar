import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import API from '../api/axios';
import ProductCard from '../components/ProductCard';

const MEN_IMG = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1200&q=80';
const WOMEN_IMG = 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200&q=80';

const CollectionPage = ({ category }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentCategory = category || searchParams.get('category') || 'All';
  const isMen = currentCategory === 'Men';
  const isWomen = currentCategory === 'Women';
  const isLuxury = currentCategory === 'Luxury';
  const isWedding = currentCategory === 'Wedding Edit';

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [count, setCount] = useState(0);
  const [pages, setPages] = useState(1);

  const [selectedSubCat, setSelectedSubCat] = useState(searchParams.get('subCategory') || '');
  const [sort, setSort] = useState('newest');
  const pageNum = Number(searchParams.get('page')) || 1;

  const subCategories = isMen
    ? ['Kurta', 'Shalwar Kameez', 'Waistcoat', 'Suit', 'Casual Wear']
    : isWomen
    ? ['Lawn Suit', 'Chiffon', 'Formal', 'Stitched', 'Unstitched', 'Winter Collection']
    : isLuxury
    ? ['Formal', 'Chiffon', 'Stitched', 'Suit']
    : isWedding
    ? ['Formal', 'Chiffon', 'Stitched', 'Kurta']
    : ['Kurta', 'Shalwar Kameez', 'Waistcoat', 'Suit', 'Lawn Suit', 'Chiffon', 'Formal', 'Stitched'];

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const sortMap = { newest: '', price_asc: 'price_asc', price_desc: 'price_desc', rating: 'rating' };
      const keywordFilter = searchParams.get('keyword') || (isLuxury ? 'Collection' : isWedding ? 'Festive' : '');
      const subCatFilter = selectedSubCat || searchParams.get('subCategory') || '';
      const params = new URLSearchParams({
        ...(currentCategory && currentCategory !== 'All' && !isLuxury && !isWedding && { category: currentCategory }),
        ...(keywordFilter && { keyword: keywordFilter }),
        ...(subCatFilter && { subCategory: subCatFilter }),
        ...(searchParams.get('newArrival') && { newArrival: 'true' }),
        ...(searchParams.get('featured') && { featured: 'true' }),
        ...(searchParams.get('sale') && { sale: 'true' }),
        ...(sortMap[sort] && { sort: sortMap[sort] }),
        pageSize: 40,
        pageNumber: pageNum,
      });
      const { data } = await API.get(`/products?${params}`);
      setProducts(data.products || []);
      setCount(data.count || 0);
      setPages(data.pages || 1);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [currentCategory, isLuxury, isWedding, searchParams, pageNum, sort, selectedSubCat]);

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
            backgroundImage: `url(${isMen ? MEN_IMG : WOMEN_IMG})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            opacity: 0.25,
          }}
        />
        <div className="collection-header-content">
          <div className="label">
            {isMen ? 'MEN COLLECTION' : isWomen ? 'WOMEN COLLECTION' : isLuxury ? 'LUXURY COLLECTION' : isWedding ? 'THE WEDDING EDIT' : 'OUR COLLECTIONS'}
          </div>
          <h1>
            {isMen ? "Men's Fashion" : isWomen ? "Women's Fashion" : isLuxury ? 'Luxury Pret & Formals' : isWedding ? 'Wedding & Festive Edit' : 'Complete Collection'}
          </h1>
          <p>
            {isMen
              ? 'Classic kurtas, shalwar kameez & waistcoats crafted for the modern man.'
              : isWomen
              ? 'Grace in every thread. Premium lawn, chiffon & festive dresses.'
              : isLuxury
              ? 'Exquisite craftsmanship, hand-embellished details and royal aesthetics.'
              : isWedding
              ? 'Bridal, groom and festive wedding couture tailored for unforgettable celebrations.'
              : 'Discover premium clothing collections for men and women.'}
          </p>
        </div>
        <div style={{
          position: 'absolute', right: 60, bottom: 40, textAlign: 'right',
          fontFamily: 'Cormorant Garamond, serif', fontStyle: 'italic',
          fontSize: 'clamp(1.5rem, 3vw, 2.5rem)', color: 'rgba(255,255,255,0.6)',
          lineHeight: 1.3,
        }}>
          {isMen ? 'Style\nConfidence\nEveryday' : 'Elegant\nStylish\nYou'}
        </div>
      </div>

      <div className="section-sm">
        <div className="container">
          {/* Filter & Sort Bar */}
          <div style={{
            display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center',
            gap: 12, marginBottom: 24, paddingBottom: 16, borderBottom: '1px solid #e2e8f0',
          }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
              <button
                className={`btn btn-sm ${!selectedSubCat ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setSelectedSubCat('')}
              >
                All ({count})
              </button>
              {subCategories.map((sub) => (
                <button
                  key={sub}
                  className={`btn btn-sm ${selectedSubCat === sub ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => setSelectedSubCat(selectedSubCat === sub ? '' : sub)}
                >
                  {sub}
                </button>
              ))}
            </div>
            <select
              className="sort-select"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort products"
            >
              <option value="newest">Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>

          {loading ? (
            <div className="loader-wrap"><div className="loader" /></div>
          ) : products.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0' }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
              <h3 style={{ color: 'var(--navy)', marginBottom: 8 }}>No products found</h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>Try clearing filters or check back soon</p>
              {selectedSubCat && (
                <button className="btn btn-primary btn-sm" onClick={() => setSelectedSubCat('')}>Show All</button>
              )}
            </div>
          ) : (
            <div className="collection-products-grid">
              {products.map((product, idx) => (
                <ProductCard key={product._id} product={product} cardIndex={idx} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {pages > 1 && (
            <div className="pagination">
              {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  className={`page-btn ${p === pageNum ? 'active' : ''}`}
                  onClick={() => setSearchParams({ page: p })}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CollectionPage;
