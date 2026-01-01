import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { FiClock, FiMapPin, FiEye, FiPackage } from 'react-icons/fi';
import { motion } from 'framer-motion';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      fetchOrders();
    }
  }, [user]);

  const fetchOrders = async () => {
    try {
      const response = await axios.get('/api/orders/my-orders');
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      placed: '#ffa500',
      confirmed: '#4ecdc4',
      preparing: '#ff6b6b',
      ready: '#45b7d1',
      picked_up: '#96ceb4',
      on_the_way: '#667eea',
      delivered: '#2ecc71',
      cancelled: '#e74c3c'
    };
    return colors[status] || '#666';
  };

  const getStatusText = (status) => {
    const statusTexts = {
      placed: 'Order Placed',
      confirmed: 'Confirmed',
      preparing: 'Preparing',
      ready: 'Ready for Pickup',
      picked_up: 'Picked Up',
      on_the_way: 'On the Way',
      delivered: 'Delivered',
      cancelled: 'Cancelled'
    };
    return statusTexts[status] || status;
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="error-page">
        <h2>Please login to view your orders</h2>
        <Link to="/login" className="btn btn-primary">
          Login
        </Link>
      </div>
    );
  }

  return (
    <div className="orders-page">
      <div className="container">
        <motion.h1 
          className="page-title"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          My Orders
        </motion.h1>

        {orders.length === 0 ? (
          <motion.div 
            className="empty-orders"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <FiPackage className="empty-icon" />
            <h2>No orders yet</h2>
            <p>Start exploring restaurants and place your first order!</p>
            <Link to="/" className="btn btn-primary">
              Browse Restaurants
            </Link>
          </motion.div>
        ) : (
          <motion.div 
            className="orders-grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            {orders.map((order, index) => (
              <motion.div
                key={order._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <OrderCard order={order} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      <style jsx>{`
        .orders-page {
          min-height: 100vh;
          padding: 2rem 0;
        }

        .page-title {
          text-align: center;
          font-size: 2.5rem;
          font-weight: 700;
          margin-bottom: 3rem;
          color: #333;
        }

        .empty-orders {
          text-align: center;
          max-width: 400px;
          margin: 0 auto;
          padding: 3rem;
        }

        .empty-icon {
          font-size: 4rem;
          color: #ccc;
          margin-bottom: 2rem;
        }

        .empty-orders h2 {
          font-size: 2rem;
          margin-bottom: 1rem;
          color: #333;
        }

        .empty-orders p {
          color: #666;
          margin-bottom: 2rem;
        }

        .orders-grid {
          display: grid;
          gap: 2rem;
          max-width: 800px;
          margin: 0 auto;
        }

        .error-page {
          text-align: center;
          padding: 3rem;
        }

        .error-page h2 {
          font-size: 2rem;
          margin-bottom: 2rem;
          color: #333;
        }
      `}</style>
    </div>
  );
};

const OrderCard = ({ order }) => {
  return (
    <div className="order-card card">
      <div className="order-header">
        <div className="order-info">
          <h3 className="restaurant-name">{order.restaurant.name}</h3>
          <div className="order-meta">
            <span className="order-id">#{order._id.slice(-6)}</span>
            <span className="order-date">
              {new Date(order.createdAt).toLocaleDateString()}
            </span>
          </div>
        </div>
        
        <div className="order-status">
          <span 
            className="status-badge"
            style={{ backgroundColor: getStatusColor(order.status) }}
          >
            {getStatusText(order.status)}
          </span>
        </div>
      </div>

      <div className="order-items">
        {order.items.slice(0, 3).map(item => (
          <div key={item._id} className="order-item">
            <span className="item-name">{item.name}</span>
            <span className="item-quantity">x{item.quantity}</span>
          </div>
        ))}
        {order.items.length > 3 && (
          <div className="more-items">
            +{order.items.length - 3} more items
          </div>
        )}
      </div>

      <div className="order-details">
        <div className="delivery-info">
          <FiMapPin />
          <span>{order.deliveryAddress.city}</span>
        </div>
        
        <div className="order-time">
          <FiClock />
          <span>{new Date(order.createdAt).toLocaleTimeString()}</span>
        </div>
      </div>

      <div className="order-footer">
        <div className="order-total">
          <span className="total-label">Total:</span>
          <span className="total-amount">₹{order.total}</span>
        </div>
        
        <Link 
          to={`/track/${order._id}`}
          className="btn btn-primary track-btn"
        >
          <FiEye />
          Track Order
        </Link>
      </div>

      <style jsx>{`
        .order-card {
          transition: all 0.3s ease;
        }

        .order-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 15px 40px rgba(0, 0, 0, 0.15);
        }

        .order-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1.5rem;
        }

        .restaurant-name {
          font-size: 1.25rem;
          font-weight: 700;
          margin-bottom: 0.5rem;
          color: #333;
        }

        .order-meta {
          display: flex;
          gap: 1rem;
          font-size: 0.875rem;
          color: #666;
        }

        .order-id {
          background: rgba(102, 126, 234, 0.1);
          color: #667eea;
          padding: 0.25rem 0.75rem;
          border-radius: 15px;
          font-weight: 600;
        }

        .status-badge {
          color: white;
          padding: 0.5rem 1rem;
          border-radius: 20px;
          font-size: 0.875rem;
          font-weight: 600;
        }

        .order-items {
          margin-bottom: 1.5rem;
        }

        .order-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.5rem 0;
          border-bottom: 1px solid #f0f0f0;
        }

        .item-name {
          font-weight: 500;
          color: #333;
        }

        .item-quantity {
          color: #666;
          font-size: 0.875rem;
        }

        .more-items {
          color: #667eea;
          font-size: 0.875rem;
          font-weight: 500;
          padding: 0.5rem 0;
          text-align: center;
        }

        .order-details {
          display: flex;
          gap: 2rem;
          margin-bottom: 1.5rem;
          flex-wrap: wrap;
        }

        .delivery-info, .order-time {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: #666;
          font-size: 0.875rem;
        }

        .order-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 1rem;
          border-top: 2px solid #f0f0f0;
        }

        .order-total {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .total-label {
          color: #666;
          font-weight: 500;
        }

        .total-amount {
          font-size: 1.25rem;
          font-weight: 700;
          color: #333;
        }

        .track-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.5rem;
        }

        @media (max-width: 768px) {
          .order-header {
            flex-direction: column;
            gap: 1rem;
          }

          .order-details {
            flex-direction: column;
            gap: 1rem;
          }

          .order-footer {
            flex-direction: column;
            gap: 1rem;
            align-items: stretch;
          }

          .track-btn {
            justify-content: center;
          }
        }
      `}</style>
    </div>
  );
};

// Helper functions (same as in OrderTracking component)
const getStatusColor = (status) => {
  const colors = {
    placed: '#ffa500',
    confirmed: '#4ecdc4',
    preparing: '#ff6b6b',
    ready: '#45b7d1',
    picked_up: '#96ceb4',
    on_the_way: '#667eea',
    delivered: '#2ecc71',
    cancelled: '#e74c3c'
  };
  return colors[status] || '#666';
};

const getStatusText = (status) => {
  const statusTexts = {
    placed: 'Order Placed',
    confirmed: 'Confirmed',
    preparing: 'Preparing',
    ready: 'Ready for Pickup',
    picked_up: 'Picked Up',
    on_the_way: 'On the Way',
    delivered: 'Delivered',
    cancelled: 'Cancelled'
  };
  return statusTexts[status] || status;
};

export default Orders;