import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useCart } from '../context/CartContext';
import { FiStar, FiClock, FiMapPin, FiPhone, FiMessageCircle, FiPlus, FiMinus } from 'react-icons/fi';
import { motion } from 'framer-motion';

const RestaurantDetail = () => {
  const { id } = useParams();
  const [restaurant, setRestaurant] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const { addToCart, cartItems } = useCart();

  useEffect(() => {
    fetchRestaurant();
    fetchReviews();
  }, [id]);

  const fetchRestaurant = async () => {
    try {
      const response = await axios.get(`/api/restaurants/${id}`);
      setRestaurant(response.data);
    } catch (error) {
      console.error('Error fetching restaurant:', error);
      toast.error('Failed to load restaurant details');
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await axios.get(`/api/reviews/restaurant/${id}`);
      setReviews(response.data.reviews || []);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    }
  };

  const handleAddToCart = (item) => {
    addToCart(item, restaurant);
    toast.success(`${item.name} added to cart!`);
  };

  const getItemQuantityInCart = (itemId) => {
    const cartItem = cartItems.find(item => item._id === itemId);
    return cartItem ? cartItem.quantity : 0;
  };

  const openWhatsApp = (type) => {
    const phone = type === 'restaurant' ? restaurant.whatsapp : restaurant.deliveryPartner?.phone;
    const message = type === 'restaurant' 
      ? `Hi! I'm interested in ordering from ${restaurant.name}. Can you help me?`
      : `Hi! I'd like to track my order from ${restaurant.name}. Can you provide an update?`;
    
    const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="error-page">
        <h2>Restaurant not found</h2>
        <p>The restaurant you're looking for doesn't exist.</p>
      </div>
    );
  }

  const categories = ['all', ...new Set(restaurant.menu.map(item => item.category))];
  const filteredMenu = selectedCategory === 'all' 
    ? restaurant.menu 
    : restaurant.menu.filter(item => item.category === selectedCategory);

  return (
    <div className="restaurant-detail">
      {/* Restaurant Header */}
      <motion.section 
        className="restaurant-header"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="restaurant-hero">
          <img 
            src={restaurant.images?.[0] || '/api/placeholder/800/300'} 
            alt={restaurant.name}
            className="restaurant-hero-image"
          />
          <div className="restaurant-hero-overlay">
            <div className="container">
              <div className="restaurant-info">
                <h1 className="restaurant-name">{restaurant.name}</h1>
                <p className="restaurant-description">{restaurant.description}</p>
                
                <div className="restaurant-meta">
                  <div className="rating">
                    <FiStar />
                    <span>{restaurant.rating || 4.2}</span>
                    <span className="review-count">({restaurant.reviewCount || 100}+ reviews)</span>
                  </div>
                  
                  <div className="delivery-info">
                    <FiClock />
                    <span>{restaurant.deliveryTime}</span>
                  </div>
                  
                  <div className="location">
                    <FiMapPin />
                    <span>{restaurant.address.city}</span>
                  </div>
                </div>
                
                <div className="cuisine-tags">
                  {restaurant.cuisine.map(cuisine => (
                    <span key={cuisine} className="cuisine-tag">{cuisine}</span>
                  ))}
                </div>
                
                {/* Contact Buttons */}
                <div className="contact-buttons">
                  <button 
                    onClick={() => openWhatsApp('restaurant')}
                    className="btn btn-whatsapp"
                  >
                    <FiMessageCircle />
                    WhatsApp Restaurant
                  </button>
                  <a 
                    href={`tel:${restaurant.phone}`}
                    className="btn btn-secondary"
                  >
                    <FiPhone />
                    Call Restaurant
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Menu Section */}
      <section className="menu-section">
        <div className="container">
          <h2 className="section-title">Our Menu</h2>
          
          {/* Category Filter */}
          <div className="category-filter">
            {categories.map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
              >
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </button>
            ))}
          </div>
          
          {/* Menu Items */}
          <motion.div 
            className="menu-grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            {filteredMenu.map((item, index) => (
              <motion.div
                key={item._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <MenuItem 
                  item={item} 
                  onAddToCart={handleAddToCart}
                  quantityInCart={getItemQuantityInCart(item._id)}
                />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Reviews Section */}
      <section className="reviews-section">
        <div className="container">
          <h2 className="section-title">Customer Reviews</h2>
          <div className="reviews-grid">
            {reviews.slice(0, 6).map(review => (
              <ReviewCard key={review._id} review={review} />
            ))}
          </div>
        </div>
      </section>

      <style jsx>{`
        .restaurant-detail {
          min-height: 100vh;
        }

        .restaurant-hero {
          position: relative;
          height: 400px;
          overflow: hidden;
        }

        .restaurant-hero-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .restaurant-hero-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(45deg, rgba(0,0,0,0.7), rgba(0,0,0,0.3));
          display: flex;
          align-items: center;
          color: white;
        }

        .restaurant-info {
          max-width: 600px;
        }

        .restaurant-name {
          font-size: 3rem;
          font-weight: 800;
          margin-bottom: 1rem;
        }

        .restaurant-description {
          font-size: 1.25rem;
          margin-bottom: 1.5rem;
          opacity: 0.9;
        }

        .restaurant-meta {
          display: flex;
          gap: 2rem;
          margin-bottom: 1.5rem;
          flex-wrap: wrap;
        }

        .rating, .delivery-info, .location {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: rgba(255, 255, 255, 0.2);
          padding: 0.5rem 1rem;
          border-radius: 20px;
          backdrop-filter: blur(10px);
        }

        .review-count {
          opacity: 0.8;
          font-size: 0.875rem;
        }

        .cuisine-tags {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
          margin-bottom: 2rem;
        }

        .cuisine-tag {
          background: rgba(255, 255, 255, 0.2);
          color: white;
          padding: 0.5rem 1rem;
          border-radius: 20px;
          font-size: 0.875rem;
          font-weight: 500;
          backdrop-filter: blur(10px);
        }

        .contact-buttons {
          display: flex;
          gap: 1rem;
          flex-wrap: wrap;
        }

        .btn-whatsapp {
          background: #25D366;
          color: white;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .btn-whatsapp:hover {
          background: #128C7E;
        }

        .menu-section {
          padding: 3rem 0;
          background: rgba(255, 255, 255, 0.8);
          backdrop-filter: blur(20px);
        }

        .section-title {
          text-align: center;
          font-size: 2.5rem;
          font-weight: 700;
          margin-bottom: 2rem;
          color: #333;
        }

        .category-filter {
          display: flex;
          justify-content: center;
          gap: 1rem;
          margin-bottom: 3rem;
          flex-wrap: wrap;
        }

        .category-btn {
          padding: 0.75rem 1.5rem;
          border: 2px solid rgba(102, 126, 234, 0.2);
          background: white;
          border-radius: 25px;
          cursor: pointer;
          transition: all 0.3s ease;
          font-weight: 500;
        }

        .category-btn:hover {
          border-color: #667eea;
          transform: translateY(-2px);
        }

        .category-btn.active {
          background: linear-gradient(45deg, #667eea, #764ba2);
          color: white;
          border-color: transparent;
        }

        .menu-grid {
          display: grid;
          gap: 2rem;
        }

        .reviews-section {
          padding: 3rem 0;
        }

        .reviews-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 2rem;
        }

        @media (max-width: 768px) {
          .restaurant-hero {
            height: 300px;
          }

          .restaurant-name {
            font-size: 2rem;
          }

          .restaurant-meta {
            flex-direction: column;
            gap: 1rem;
          }

          .contact-buttons {
            flex-direction: column;
          }

          .category-filter {
            justify-content: flex-start;
            overflow-x: auto;
            padding-bottom: 1rem;
          }
        }
      `}</style>
    </div>
  );
};

const MenuItem = ({ item, onAddToCart, quantityInCart }) => {
  return (
    <div className="menu-item card">
      <div className="menu-item-content">
        <img 
          src={item.image || '/api/placeholder/150/150'} 
          alt={item.name}
          className="menu-item-image"
        />
        
        <div className="menu-item-info">
          <div className="menu-item-header">
            <h4 className="menu-item-name">{item.name}</h4>
            {item.isVeg && <span className="veg-indicator">🟢</span>}
          </div>
          
          <p className="menu-item-description">{item.description}</p>
          
          <div className="menu-item-meta">
            <div className="menu-item-price">₹{item.price}</div>
            <div className="menu-item-rating">
              <FiStar />
              <span>{item.rating || 4.0}</span>
            </div>
          </div>
          
          <div className="menu-item-actions">
            {quantityInCart > 0 ? (
              <div className="quantity-controls">
                <button className="quantity-btn">
                  <FiMinus />
                </button>
                <span className="quantity-display">{quantityInCart}</span>
                <button 
                  className="quantity-btn"
                  onClick={() => onAddToCart(item)}
                >
                  <FiPlus />
                </button>
              </div>
            ) : (
              <button 
                onClick={() => onAddToCart(item)}
                className="btn btn-primary add-btn"
              >
                <FiPlus />
                Add to Cart
              </button>
            )}
          </div>
        </div>
      </div>
      
      <style jsx>{`
        .menu-item {
          transition: all 0.3s ease;
        }

        .menu-item:hover {
          transform: translateY(-5px);
        }

        .menu-item-content {
          display: flex;
          gap: 1.5rem;
        }

        .menu-item-image {
          width: 150px;
          height: 150px;
          object-fit: cover;
          border-radius: 15px;
          flex-shrink: 0;
        }

        .menu-item-info {
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .menu-item-header {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 0.5rem;
        }

        .menu-item-name {
          font-size: 1.25rem;
          font-weight: 700;
          color: #333;
        }

        .veg-indicator {
          font-size: 0.875rem;
        }

        .menu-item-description {
          color: #666;
          margin-bottom: 1rem;
          line-height: 1.5;
          flex: 1;
        }

        .menu-item-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
        }

        .menu-item-price {
          font-size: 1.5rem;
          font-weight: 700;
          color: #667eea;
        }

        .menu-item-rating {
          display: flex;
          align-items: center;
          gap: 0.25rem;
          color: #ffa500;
          font-weight: 600;
        }

        .menu-item-actions {
          display: flex;
          justify-content: flex-end;
        }

        .add-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .quantity-controls {
          display: flex;
          align-items: center;
          gap: 1rem;
          background: rgba(102, 126, 234, 0.1);
          border-radius: 25px;
          padding: 0.5rem 1rem;
        }

        .quantity-btn {
          width: 35px;
          height: 35px;
          border: none;
          border-radius: 50%;
          background: #667eea;
          color: white;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          transition: all 0.3s ease;
        }

        .quantity-btn:hover {
          background: #5a67d8;
          transform: scale(1.1);
        }

        .quantity-display {
          font-weight: 700;
          font-size: 1.1rem;
          min-width: 30px;
          text-align: center;
        }

        @media (max-width: 768px) {
          .menu-item-content {
            flex-direction: column;
            text-align: center;
          }

          .menu-item-image {
            width: 100%;
            height: 200px;
          }

          .menu-item-actions {
            justify-content: center;
          }
        }
      `}</style>
    </div>
  );
};

const ReviewCard = ({ review }) => {
  return (
    <div className="review-card card">
      <div className="review-header">
        <div className="reviewer-info">
          <img 
            src={review.customer?.avatar || '/api/placeholder/40/40'} 
            alt={review.customer?.name}
            className="reviewer-avatar"
          />
          <div>
            <h5 className="reviewer-name">{review.customer?.name}</h5>
            <div className="review-rating">
              {[...Array(10)].map((_, i) => (
                <FiStar 
                  key={i} 
                  className={i < review.rating ? 'star-filled' : 'star-empty'} 
                />
              ))}
              <span className="rating-text">{review.rating}/10</span>
            </div>
          </div>
        </div>
        <div className="review-date">
          {new Date(review.createdAt).toLocaleDateString()}
        </div>
      </div>
      
      <p className="review-comment">{review.comment}</p>
      
      {review.tags && review.tags.length > 0 && (
        <div className="review-tags">
          {review.tags.map(tag => (
            <span key={tag} className="review-tag">{tag}</span>
          ))}
        </div>
      )}
      
      <style jsx>{`
        .review-card {
          padding: 1.5rem;
        }

        .review-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1rem;
        }

        .reviewer-info {
          display: flex;
          gap: 1rem;
          align-items: center;
        }

        .reviewer-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          object-fit: cover;
        }

        .reviewer-name {
          font-weight: 600;
          margin-bottom: 0.25rem;
        }

        .review-rating {
          display: flex;
          align-items: center;
          gap: 0.25rem;
        }

        .star-filled {
          color: #ffa500;
        }

        .star-empty {
          color: #e0e0e0;
        }

        .rating-text {
          margin-left: 0.5rem;
          font-weight: 600;
          color: #667eea;
        }

        .review-date {
          color: #666;
          font-size: 0.875rem;
        }

        .review-comment {
          line-height: 1.6;
          margin-bottom: 1rem;
          color: #333;
        }

        .review-tags {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
        }

        .review-tag {
          background: rgba(102, 126, 234, 0.1);
          color: #667eea;
          padding: 0.25rem 0.75rem;
          border-radius: 15px;
          font-size: 0.75rem;
          font-weight: 500;
        }
      `}</style>
    </div>
  );
};

export default RestaurantDetail;