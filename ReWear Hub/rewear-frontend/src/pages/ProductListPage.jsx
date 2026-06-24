// src/pages/ProductListPage.jsx
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import '../styles/ProductListPage.css';
import { Link } from 'react-router-dom';

const ProductListPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showFilters, setShowFilters] = useState(window.innerWidth > 992);

  const [filters, setFilters] = useState({
    category: '',
    size: '',
    condition: '',
    priceRange: '',
    material: '',
  });

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get('http://localhost:8080/api/v1/categories');
        setCategories(res.data);
      } catch (err) {
        console.error('Failed to load categories:', err);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchFilteredProducts = async () => {
      try {
        const query = new URLSearchParams();

        if (filters.category) query.append('category', filters.category);
        if (filters.size) query.append('size', filters.size);
        if (filters.condition) query.append('condition', filters.condition);
        if (filters.priceRange) query.append('priceRange', filters.priceRange);
        if (filters.material) query.append('material', filters.material);

        const res = await axios.get(`http://localhost:8080/api/v1/products?${query.toString()}`);
        setProducts(res.data);
      } catch (err) {
        console.error('Failed to load products:', err);
      }
    };

    fetchFilteredProducts();
  }, [filters]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 992) setShowFilters(true);
      else setShowFilters(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleClearFilters = () => {
    setFilters({
      category: '',
      size: '',
      condition: '',
      priceRange: '',
      material: '',
    });
  };

  const isLoggedIn = localStorage.getItem('auth');

  return (
    <div className="product-list-page">
      <h2 className="product-list-title word-fall-title">
        {['Browse', 'Thrift', 'Treasures'].map((word, i) => (
          <span key={i} className="word-drop" style={{ animationDelay: `${i * 0.4}s` }}>
            {word}
          </span>
        ))}
      </h2>

      <div className="product-list-wrapper">
        <div className="filter-toggle-header" onClick={() => setShowFilters(!showFilters)}>
          <h3>Filters {showFilters ? '▲' : '▼'}</h3>
        </div>

        {showFilters && (
          <aside className="filter-sidebar">
            <h3>Filters</h3>

            <label htmlFor="category">Category</label>
            <select name="category" value={filters.category} onChange={handleFilterChange}>
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>

            <label htmlFor="size">Size</label>
            <select name="size" value={filters.size} onChange={handleFilterChange}>
              <option value="">All Sizes</option>
              <option value="XS">XS</option>
              <option value="S">S</option>
              <option value="M">M</option>
              <option value="L">L</option>
              <option value="XL">XL</option>
            </select>

            <label htmlFor="condition">Condition</label>
            <select name="condition" value={filters.condition} onChange={handleFilterChange}>
              <option value="">All Conditions</option>
              <option value="new">New</option>
              <option value="used">Used</option>
            </select>

            <label htmlFor="priceRange">Price Range</label>
            <select name="priceRange" value={filters.priceRange} onChange={handleFilterChange}>
              <option value="">All Prices</option>
              <option value="low">Below Rs.500</option>
              <option value="medium">Rs.500 - Rs.1000</option>
              <option value="high">Above Rs.1000</option>
            </select>

            <label htmlFor="material">Material</label>
            <select name="material" value={filters.material} onChange={handleFilterChange}>
              <option value="">All Materials</option>
              <option value="cotton">Cotton</option>
              <option value="wool">Wool</option>
              <option value="denim">Denim</option>
              <option value="silk">Silk</option>
              <option value="leather">Leather</option>
              <option value="polyester">Polyester</option>
            </select>

            <button className="clear-filter-btn" onClick={handleClearFilters}>
              Clear Filters
            </button>
          </aside>
        )}

        <section className="product-grid-section">
          {products.length > 0 ? (
            <div className="product-grid">
              {products.map((product) => {
                const outOfStock = product.isSold || product.isReserved;
                return (
                  <div key={product._id} className="product-card">
                    <div className="product-img-wrapper">
                      {outOfStock && <span className="stock-ribbon">Out of Stock</span>}
                      <img
                        src={
                          product.photos?.[0]
                            ? `http://localhost:8080${product.photos[0]}`
                            : '/placeholder.jpg'
                        }
                        alt={product.title}
                        className="product-img"
                        onError={(e) => (e.target.src = '/placeholder.jpg')}
                      />
                    </div>

                    <div className="product-info">
                      <h3>{product.title}</h3>

                      <div className="info-row">
                        <span className="product-price">Rs. {product.price}</span>
                        <span className="product-condition">Condition: {product.condition}</span>
                      </div>

                      {isLoggedIn ? (
                        <Link
                          to={`/product/${product._id}`}
                          className={`view-btn ${outOfStock ? 'disabled' : ''}`}
                          onClick={(e) => {
                            if (outOfStock) e.preventDefault();
                          }}
                        >
                          {outOfStock ? 'Not Available' : 'View Details'}
                        </Link>
                      ) : (
                        <button
                          className="view-btn"
                          onClick={() =>
                            alert('Please login to view product details or add to cart.')
                          }
                          disabled={outOfStock}
                        >
                          {outOfStock ? 'Not Available' : 'View Details'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="no-products">No products available at the moment.</p>
          )}
        </section>
      </div>
    </div>
  );
};

export default ProductListPage;
