import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FiSearch, FiStar, FiClock, FiMapPin } from 'react-icons/fi';
import { motion } from 'framer-motion';

const Home = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState('');
  const [sortBy, setSortBy] = useState('rating');

  const cuisines = ['Italian', 'Chinese', 'Indian', 'Mexican', 'Thai', 'American', 'Japanese'];

  useEffect(() => {
    fetchRestaurants();
  }, [selectedCuisine, sortBy]);

  const fetchRestaurants = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (selectedCuisine) params.append('cuisine', selectedCuisine);
      if (sortBy) params.append('sortBy', sortBy);
      if (searchTerm) params.append('search', searchTerm);

      const response = await axios.get(`/api/restaurants?${params}`);
      setRestaurants(response.data);
    } catch (error) {
      console.error('Error fetching restaurants:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchRestaurants();
  };

  const filteredRestaurants = restaurants.filter(restaurant =>
    restaurant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    restaurant.cuisine.some(c => c.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="home-page">
      {/* Hero Section */}
      <motion.section 
        className="hero"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="container">
          <div className="hero-content">
            <h1 className="hero-title">
              Delicious Food, <span className="gradient-text">Delivered Fast</span>
            </h1>
            <p className="hero-subtitle">
              Discover amazing restaurants and get your favorite meals delivered in minutes
            </p>
            
            {/* Search Bar */}
            <form onSubmit={handleSearch} className="search-form">
              <div className="search-input-group">
                <FiSearch className="search-icon" />
                <input
                  type="text"
                  placeholder="Search for restaurants, cuisines, or dishes..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
                <button type="submit" className="btn btn-primary search-btn">
                  Search
                </button>
              </div>
            </form>
          </div>
        </div>
      </motion.section>

      {/* Filters Section */}
      <section className="filters-section">
        <div className="container">
          <div className="filters">
            <div className="filter-group">
              <label>Cuisine:</label>
              <select 
                value={selectedCuisine} 
                onChange={(e) => setSelectedCuisine(e.target.value)}
                className="filter-select"
              >
                <option value="">All Cuisines</option>
                {cuisines.map(cuisine => (
                  <option key={cuisine} value={cuisine}>{cuisine}</option>
                ))}
              </select>
            </div>
            
            <div className="filter-group">
              <label>Sort by:</label>
              <select 
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value)}
                className="filter-select"
              >
                <option value="rating">Rating</option>
                <option value="deliveryTime">Delivery Time</option>
                <option value="distance">Distance</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Restaurants Grid */}
      <section className="restaurants-section">
        <div className="container">
          <h2 className="section-title">Popular Restaurants</h2>
          
          {loading ? (
            <div className="loading">
              <div className="spinner"></div>
            </div>
          ) : (
            <motion.div 
              className="restaurants-grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              {filteredRestaurants.map((restaurant, index) => (
                <motion.div
                  key={restaurant._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <RestaurantCard restaurant={restaurant} />
                </motion.div>
              ))}
            </motion.div>
          )}
          
          {!loading && filteredRestaurants.length === 0 && (
            <div className="no-results">
              <h3>No restaurants found</h3>
              <p>Try adjusting your search or filters</p>
            </div>
          )}
        </div>
      </section>

      <style jsx>{`
        .home-page {
          min-height: 100vh;
        }

        .hero {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          padding: 4rem 0;
          text-align: center;
          color: white;
        }

        .hero-content {
          max-width: 800px;
          margin: 0 auto;
        }

        .hero-title {
          font-size: 3.5rem;
          font-weight: 800;
          margin-bottom: 1rem;
          line-height: 1.2;
        }

        .gradient-text {
          background: linear-gradient(45deg, #ff6b6b, #4ecdc4);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .hero-subtitle {
          font-size: 1.25rem;
          margin-bottom: 2rem;
          opacity: 0.9;
        }

        .search-form {
          max-width: 600px;
          margin: 0 auto;
        }

        .search-input-group {
          display: flex;
          background: rgba(255, 255, 255, 0.95);
          border-radius: 50px;
          padding: 0.5rem;
          align-items: center;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
        }

        .search-icon {
          margin-left: 1rem;
          color: #666;
          font-size: 1.25rem;
        }

        .search-input {
          flex: 1;
          border: none;
          outline: none;
          padding: 1rem;
          font-size: 1rem;
          background: transparent;
        }

        .search-btn {
          margin: 0;
          border-radius: 40px;
        }

        .filters-section {
          padding: 2rem 0;
          background: rgba(255, 255, 255, 0.8);
          backdrop-filter: blur(20px);
        }

        .filters {
          display: flex;
          gap: 2rem;
          justify-content: center;
          flex-wrap: wrap;
        }

        .filter-group {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .filter-group label {
          font-weight: 600;
          color: #333;
        }

        .filter-select {
          padding: 0.5rem 1rem;
          border: 2px solid rgba(102, 126, 234, 0.2);
          border-radius: 25px;
          background: white;
          outline: none;
          cursor: pointer;
        }

        .filter-select:focus {
          border-color: #667eea;
        }

        .restaurants-section {
          padding: 3rem 0;
        }

        .section-title {
          text-align: center;
          font-size: 2.5rem;
          font-weight: 700;
          margin-bottom: 3rem;
          color: #333;
        }

        .restaurants-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
          gap: 2rem;
        }

        .no-results {
          text-align: center;
          padding: 3rem;
          color: #666;
        }

        @media (max-width: 768px) {
          .hero-title {
            font-size: 2.5rem;
          }

          .search-input-group {
            flex-direction: column;
            border-radius: 20px;
            padding: 1rem;
          }

          .search-input {
            width: 100%;
            margin-bottom: 1rem;
          }

          .search-btn {
            width: 100%;
          }

          .filters {
            flex-direction: column;
            align-items: center;
          }

          .restaurants-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

const RestaurantCard = ({ restaurant }) => {
  return (
    <Link to={`/restaurant/${restaurant._id}`} className="restaurant-card-link">
      <div className="restaurant-card card">
        <div className="restaurant-image-container">
          <img 
            src={restaurant.images?.[0] || '/api/placeholder/400/200'} 
            alt={restaurant.name}
            className="restaurant-image"
          />
          {restaurant.offers?.length > 0 && (
            <div className="offer-badge">
              {restaurant.offers[0].discount}% OFF
            </div>
          )}
        </div>
        
        <div className="restaurant-info">
          <h3 className="restaurant-name">{restaurant.name}</h3>
          
          <div className="restaurant-meta">
            <div className="rating">
              <FiStar />
              <span>{restaurant.rating || 4.2}</span>
              <span className="review-count">({restaurant.reviewCount || 100}+)</span>
            </div>
            
            <div className="delivery-info">
              <FiClock />
              <span>{restaurant.deliveryTime}</span>
            </div>
          </div>
          
          <div className="cuisine-tags">
            {restaurant.cuisine.slice(0, 3).map(cuisine => (
              <span key={cuisine} className="cuisine-tag">{cuisine}</span>
            ))}
          </div>
          
          <div className="restaurant-details">
            <div className="location">
              <FiMapPin />
              <span>{restaurant.address.city}</span>
            </div>
            <div className="delivery-fee">
              ₹{restaurant.deliveryFee} delivery
            </div>
          </div>
        </div>
      </div>
      
      <style jsx>{`
        .restaurant-card-link {
          text-decoration: none;
          color: inherit;
        }

        .restaurant-card {
          overflow: hidden;
          transition: all 0.3s ease;
          cursor: pointer;
        }

        .restaurant-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
        }

        .restaurant-image-container {
          position: relative;
          overflow: hidden;
        }

        .restaurant-image {
          width: 100%;
          height: 200px;
          object-fit: cover;
          transition: transform 0.3s ease;
        }

        .restaurant-card:hover .restaurant-image {
          transform: scale(1.05);
        }

        .offer-badge {
          position: absolute;
          top: 1rem;
          left: 1rem;
          background: linear-gradient(45deg, #ff6b6b, #ffa500);
          color: white;
          padding: 0.5rem 1rem;
          border-radius: 20px;
          font-weight: 700;
          font-size: 0.875rem;
        }

        .restaurant-info {
          padding: 1.5rem;
        }

        .restaurant-name {
          font-size: 1.5rem;
          font-weight: 700;
          margin-bottom: 1rem;
          color: #333;
        }

        .restaurant-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
        }

        .rating {
          display: flex;
          align-items: center;
          gap: 0.25rem;
          background: linear-gradient(45deg, #ff6b6b, #ffa500);
          color: white;
          padding: 0.5rem 1rem;
          border-radius: 20px;
          font-weight: 600;
          font-size: 0.875rem;
        }

        .review-count {
          opacity: 0.8;
          font-size: 0.75rem;
        }

        .delivery-info {
          display: flex;
          align-items: center;
          gap: 0.25rem;
          color: #666;
          font-size: 0.875rem;
        }

        .cuisine-tags {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
          margin-bottom: 1rem;
        }

        .cuisine-tag {
          background: rgba(102, 126, 234, 0.1);
          color: #667eea;
          padding: 0.25rem 0.75rem;
          border-radius: 15px;
          font-size: 0.75rem;
          font-weight: 500;
        }

        .restaurant-details {
          display: flex;
          justify-content: space-between;
          align-items: center;
          color: #666;
          font-size: 0.875rem;
        }

        .location {
          display: flex;
          align-items: center;
          gap: 0.25rem;
        }

        .delivery-fee {
          font-weight: 600;
          color: #667eea;
        }
      `}</style>
    </Link>
  );
};

export default Home;