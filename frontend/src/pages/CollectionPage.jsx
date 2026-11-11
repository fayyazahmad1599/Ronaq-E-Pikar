import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import API from '../api/axios';
import ProductCard from '../components/ProductCard';
import { FiFilter, FiGrid, FiList, FiX } from 'react-icons/fi';

const MEN_IMG = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1200&q=80';
const WOMEN_IMG = 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200&q=80';

const CollectionPage = ({ category }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentCategory = category || searchParams.get('category') || 'All';
  const isMen = currentCategory === 'Men';
  const isWomen = currentCategory === 'Women';

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [count, setCount] = useState(0);
  const [pages, setPages] = useState(1);
  const [gridView, setGridView] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Filter state
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [selectedSubCats, setSelectedSubCats] = useState([]);
  const [priceRange, setPriceRange] = useState([1500, 12000]);
  const [sort, setSort] = useState('newest');
  const pageNum = Number(searchParams.get('page')) || 1;

  const subCategories = isMen
    ? ['Kurta', 'Shalwar Kameez', 'Waistcoat', 'Suit', 'Casual Wear']
    : isWomen
    ? ['Lawn Suit', 'Chiffon', 'Formal', 'Stitched', 'Unstitched', 'Winter Collection', 'New Arrivals', 'Accessories', 'Sale']
    : ['Kurta', 'Shalwar Kameez', 'Waistcoat', 'Suit', 'Lawn Suit', 'Chiffon', 'Formal', 'Stitched'];

  const sizes = isMen
    ? ['S', 'M', 'L', 'XL', 'XXL', '38', '40', '42', '44', '46', '48', '50']
    : ['S', 'M', 'L', 'XL', 'XXL', '6', '8', '10', '12', '14', '16', '18', '26', '28', '30', '32', '34', '36', '38', '40', '42'];

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const sortMap = { newest: '', price_asc: 'price_asc', price_desc: 'price_desc', rating: 'rating' };
      const params = new URLSearchParams({
        ...(currentCategory && currentCategory !== 'All' && { category: currentCategory }),
        ...(searchParams.get('keyword') && { keyword: searchParams.get('keyword') }),
        ...(searchParams.get('newArrival') && { newArrival: 'true' }),
        ...(searchParams.get('sale') && { sale: 'true' }),
        pageSize: 12,
        pageNumber: pageNum,
        minPrice: priceRange[0],
        maxPrice: priceRange[1],
        ...(sortMap[sort] && { sort: sortMap[sort] }),
        ...(selectedSubCats.length === 1 && { subCategory: selectedSubCats[0] }),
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
  }, [currentCategory, searchParams, pageNum, priceRange, sort, selectedSubCats]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const toggleSize = (size) => setSelectedSizes((prev) =>
    prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
  );
  const toggleSubCat = (cat) => setSelectedSubCats((prev) =>
    prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
  );

  const clearFilters = () => {
    setSelectedSizes([]);
    setSelectedSubCats([]);
    setPriceRange([1500, 12000]);
    setSort('newest');
  };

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
            {isMen ? 'MEN COLLECTION' : isWomen ? 'WOMEN COLLECTION' : 'OUR COLLECTIONS'}
          </div>
          <h1>
            {isMen ? "Men's Fashion" : isWomen ? "Women's Fashion" : "Complete Collection"}
          </h1>
          <p>
            {isMen
              ? 'Classic kurtas, shalwar kameez & waistcoats crafted for the modern man.'
              : isWomen
              ? 'Grace in every thread. Premium lawn, chiffon & festive dresses.'
              : 'Discover premium clothing collections for men and women.'}
          </p>
        </div>
        {/* Decorative italic text */}
        <div style={{
          position: 'absolute', right: 60, bottom: 40, textAlign: 'right',
          fontFamily: 'Cormorant Garamond, serif', fontStyle: 'italic',
          fontSize: 'clamp(1.5rem, 3vw, 2.5rem)', color: 'rgba(201,168,76,0.6)',
          lineHeight: 1.3,
        }}>
          {isMen ? 'Style\nConfidence\nEveryday' : 'Elegant\nStylish\nYou'}
        </div>
      </div>

      <div className="section-sm">
        <div className="container">
          <div className="collection-layout">
            {/* Mobile Filter Overlay */}
            {filtersOpen && (
              <div
                className="filter-backdrop"
                onClick={() => setFiltersOpen(false)}
              />
            )}

            {/* Filters Sidebar */}
            <div className={`filter-sidebar ${filtersOpen ? 'open' : ''}`}>
              <div className="filter-sidebar-header">
                <h3>
                  Filter By
                  <button onClick={clearFilters} style={{ fontSize: 11, color: 'var(--gold)', fontWeight: 500 }}>
                    Clear All
                  </button>
                </h3>
                <button
                  className="filter-close-btn"
                  onClick={() => setFiltersOpen(false)}
                  title="Close Filters"
                >
                  <FiX size={20} />
                </button>
              </div>

              {/* Category Filter */}
              <div className="filter-group">
                <div className="filter-group-title">Category</div>
                {subCategories.map((cat) => (
                  <label key={cat} className="filter-option">
                    <input
                      type="checkbox"
                      checked={selectedSubCats.includes(cat)}
                      onChange={() => toggleSubCat(cat)}
                    />
                    {cat}
                  </label>
                ))}
              </div>

              {/* Size Filter */}
              <div className="filter-group">
                <div className="filter-group-title">Size</div>
                <div className="size-options">
                  {sizes.map((sz) => (
                    <button
                      key={sz}
                      className={`size-btn ${selectedSizes.includes(sz) ? 'active' : ''}`}
                      onClick={() => toggleSize(sz)}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div className="filter-group">
                <div className="filter-group-title">Price Range</div>
                <input
                  type="range"
                  min="1500"
                  max="12000"
                  step="100"
                  value={priceRange[1]}
                  className="price-range-input"
                  onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                />
                <div className="price-values">
                  <span>Rs. {priceRange[0].toLocaleString()}</span>
                  <span>Rs. {priceRange[1].toLocaleString()}</span>
                </div>
              </div>

              <button
                className="btn btn-primary btn-full filter-apply-btn"
                onClick={() => setFiltersOpen(false)}
              >
                Apply Filters
              </button>
            </div>

            {/* Products Area */}
            <div>
              {/* Sort Bar */}
              <div className="sort-bar">
                <div className="sort-bar-left">
                  <button
                    className="mobile-filter-trigger"
                    onClick={() => setFiltersOpen(true)}
                  >
                    <FiFilter size={14} /> Filters
                  </button>
                  <span className="products-count-text">Showing <strong>{count}</strong> products</span>
                  {selectedSubCats.length > 0 && (
                    <span className="selected-tags">
                      {selectedSubCats.map((c) => (
                        <span key={c} style={{
                          background: 'var(--cream)', padding: '2px 8px',
                          borderRadius: 12, fontSize: 11, marginLeft: 4,
                        }}>
                          {c} <button onClick={() => toggleSubCat(c)} style={{ marginLeft: 4 }}><FiX size={10} /></button>
                        </span>
                      ))}
                    </span>
                  )}
                </div>
                <div className="sort-bar-right">
                  <select
                    className="sort-select"
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                  >
                    <option value="newest">Newest First</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="rating">Best Rating</option>
                  </select>
                  <div className="view-btns">
                    <button className={`view-btn ${gridView ? 'active' : ''}`} onClick={() => setGridView(true)}>
                      <FiGrid />
                    </button>
                    <button className={`view-btn ${!gridView ? 'active' : ''}`} onClick={() => setGridView(false)}>
                      <FiList />
                    </button>
                  </div>
                </div>
              </div>

              {loading ? (
                <div className="loader-wrap"><div className="loader" /></div>
              ) : products.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 0' }}>
                  <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
                  <h3 style={{ color: 'var(--navy)', marginBottom: 8 }}>No products found</h3>
                  <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>Try adjusting your filters</p>
                  <button className="btn btn-outline" onClick={clearFilters}>Clear Filters</button>
                </div>
              ) : (
                <div className={`products-grid ${!gridView ? 'products-grid-3' : ''}`}>
                  {products.map((product) => (
                    <ProductCard key={product._id} product={product} />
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
      </div>
    </div>
  );
};

export default CollectionPage;
