import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import io from 'socket.io-client';
import { FiMapPin, FiClock, FiCheckCircle, FiTruck, FiMessageCircle, FiPhone } from 'react-icons/fi';
import { motion } from 'framer-motion';

const OrderTracking = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    fetchOrder();
    
    // Initialize socket connection
    const newSocket = io('http://localhost:5000');
    setSocket(newSocket);
    
    // Join order room for real-time updates
    newSocket.emit('join-order', orderId);
    
    // Listen for order updates
    newSocket.on('orderUpdate', (data) => {
      if (data.orderId === orderId) {
        setOrder(prevOrder => ({
          ...prevOrder,
          status: data.status,
          trackingUpdates: data.trackingUpdates || prevOrder.trackingUpdates
        }));
      }
    });
    
    return () => {
      newSocket.disconnect();
    };
  }, [orderId]);

  const fetchOrder = async () => {
    try {
      const response = await axios.get(`/api/orders/${orderId}`);
      setOrder(response.data);
    } catch (error) {
      console.error('Error fetching order:', error);
    } finally {
      setLoading(false);
    }
  };

  const openWhatsApp = (type) => {
    let phone, message;
    
    if (type === 'restaurant') {
      phone = order.restaurant.whatsapp;
      message = `Hi! I'm tracking my order #${order._id.slice(-6)}. Can you provide an update?`;
    } else if (type === 'delivery') {
      phone = order.deliveryPartner?.phone;
      message = `Hi! I'm tracking my delivery for order #${order._id.slice(-6)}. What's the current status?`;
    }
    
    if (phone) {
      const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, '_blank');
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="error-page">
        <h2>Order not found</h2>
        <p>The order you're looking for doesn't exist.</p>
      </div>
    );
  }

  const trackingSteps = [
    { key: 'placed', label: 'Order Placed', icon: FiCheckCircle },
    { key: 'confirmed', label: 'Order Confirmed', icon: FiCheckCircle },
    { key: 'preparing', label: 'Preparing Food', icon: FiClock },
    { key: 'ready', label: 'Food Ready', icon: FiCheckCircle },
    { key: 'picked_up', label: 'Picked Up', icon: FiTruck },
    { key: 'on_the_way', label: 'On the Way', icon: FiTruck },
    { key: 'delivered', label: 'Delivered', icon: FiCheckCircle }
  ];

  const currentStepIndex = trackingSteps.findIndex(step => step.key === order.status);
  const estimatedTime = new Date(order.estimatedDeliveryTime).toLocaleTimeString();

  return (
    <div className="order-tracking">
      <div className="container">
        <motion.div 
          className="tracking-header"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1>Track Your Order</h1>
          <div className="order-info">
            <div className="order-id">Order #{order._id.slice(-6)}</div>
            <div className="estimated-time">
              <FiClock />
              Estimated delivery: {estimatedTime}
            </div>
          </div>
        </motion.div>

        <div className="tracking-content">
          {/* Order Status Timeline */}
          <motion.div 
            className="tracking-timeline card"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <h2>Order Status</h2>
            <div className="timeline">
              {trackingSteps.map((step, index) => {
                const isCompleted = index <= currentStepIndex;
                const isCurrent = index === currentStepIndex;
                const Icon = step.icon;
                
                return (
                  <motion.div 
                    key={step.key}
                    className={`timeline-step ${isCompleted ? 'completed' : ''} ${isCurrent ? 'current' : ''}`}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6, delay: index * 0.1 }}
                  >
                    <div className="step-icon">
                      <Icon />
                    </div>
                    <div className="step-content">
                      <h4>{step.label}</h4>
                      {order.trackingUpdates.find(update => update.status === step.key) && (
                        <p className="step-time">
                          {new Date(order.trackingUpdates.find(update => update.status === step.key).timestamp).toLocaleTimeString()}
                        </p>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          {/* Order Details */}
          <motion.div 
            className="order-details card"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <h2>Order Details</h2>
            
            <div className="restaurant-info">
              <h3>{order.restaurant.name}</h3>
              <div className="restaurant-address">
                <FiMapPin />
                <span>{order.restaurant.address.street}, {order.restaurant.address.city}</span>
              </div>
            </div>

            <div className="order-items">
              <h4>Items Ordered</h4>
              {order.items.map(item => (
                <div key={item._id} className="order-item">
                  <span className="item-name">{item.name}</span>
                  <span className="item-quantity">x{item.quantity}</span>
                  <span className="item-price">₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>

            <div className="order-summary">
              <div className="summary-row">
                <span>Subtotal</span>
                <span>₹{order.subtotal}</span>
              </div>
              <div className="summary-row">
                <span>Delivery Fee</span>
                <span>₹{order.deliveryFee}</span>
              </div>
              <div className="summary-row">
                <span>Tax</span>
                <span>₹{order.tax}</span>
              </div>
              <div className="summary-row total">
                <span>Total</span>
                <span>₹{order.total}</span>
              </div>
            </div>

            <div className="delivery-address">
              <h4>Delivery Address</h4>
              <div className="address">
                <FiMapPin />
                <span>
                  {order.deliveryAddress.street}, {order.deliveryAddress.city}, 
                  {order.deliveryAddress.state} - {order.deliveryAddress.zipCode}
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Contact Options */}
        <motion.div 
          className="contact-section"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          <h2>Need Help?</h2>
          <div className="contact-options">
            <button 
              onClick={() => openWhatsApp('restaurant')}
              className="btn btn-whatsapp"
            >
              <FiMessageCircle />
              WhatsApp Restaurant
            </button>
            
            {order.deliveryPartner && (
              <button 
                onClick={() => openWhatsApp('delivery')}
                className="btn btn-whatsapp"
              >
                <FiMessageCircle />
                WhatsApp Delivery Partner
              </button>
            )}
            
            <a 
              href={`tel:${order.restaurant.phone}`}
              className="btn btn-secondary"
            >
              <FiPhone />
              Call Restaurant
            </a>
          </div>
        </motion.div>
      </div>

      <style jsx>{`
        .order-tracking {
          min-height: 100vh;
          padding: 2rem 0;
        }

        .tracking-header {
          text-align: center;
          margin-bottom: 3rem;
        }

        .tracking-header h1 {
          font-size: 2.5rem;
          font-weight: 700;
          margin-bottom: 1rem;
          color: #333;
        }

        .order-info {
          display: flex;
          justify-content: center;
          gap: 2rem;
          flex-wrap: wrap;
        }

        .order-id {
          background: linear-gradient(45deg, #667eea, #764ba2);
          color: white;
          padding: 0.5rem 1rem;
          border-radius: 20px;
          font-weight: 600;
        }

        .estimated-time {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: #666;
          font-weight: 500;
        }

        .tracking-content {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
          margin-bottom: 3rem;
        }

        .tracking-timeline h2,
        .order-details h2 {
          font-size: 1.5rem;
          font-weight: 700;
          margin-bottom: 2rem;
          color: #333;
        }

        .timeline {
          position: relative;
        }

        .timeline::before {
          content: '';
          position: absolute;
          left: 20px;
          top: 0;
          bottom: 0;
          width: 2px;
          background: #e0e0e0;
        }

        .timeline-step {
          display: flex;
          align-items: center;
          margin-bottom: 2rem;
          position: relative;
        }

        .timeline-step.completed::before {
          background: linear-gradient(45deg, #667eea, #764ba2);
        }

        .step-icon {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: #e0e0e0;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: 1rem;
          z-index: 1;
          transition: all 0.3s ease;
        }

        .timeline-step.completed .step-icon {
          background: linear-gradient(45deg, #667eea, #764ba2);
          color: white;
        }

        .timeline-step.current .step-icon {
          background: #ffa500;
          color: white;
          animation: pulse 2s infinite;
        }

        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); }
        }

        .step-content h4 {
          font-weight: 600;
          margin-bottom: 0.25rem;
          color: #333;
        }

        .step-time {
          color: #666;
          font-size: 0.875rem;
        }

        .restaurant-info {
          margin-bottom: 2rem;
        }

        .restaurant-info h3 {
          font-size: 1.25rem;
          font-weight: 600;
          margin-bottom: 0.5rem;
          color: #333;
        }

        .restaurant-address {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: #666;
        }

        .order-items {
          margin-bottom: 2rem;
        }

        .order-items h4 {
          font-weight: 600;
          margin-bottom: 1rem;
          color: #333;
        }

        .order-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.75rem 0;
          border-bottom: 1px solid #f0f0f0;
        }

        .item-name {
          flex: 1;
          font-weight: 500;
        }

        .item-quantity {
          color: #666;
          margin: 0 1rem;
        }

        .item-price {
          font-weight: 600;
          color: #667eea;
        }

        .order-summary {
          margin-bottom: 2rem;
        }

        .summary-row {
          display: flex;
          justify-content: space-between;
          padding: 0.5rem 0;
        }

        .summary-row.total {
          border-top: 2px solid #f0f0f0;
          font-weight: 700;
          font-size: 1.1rem;
          color: #333;
        }

        .delivery-address h4 {
          font-weight: 600;
          margin-bottom: 1rem;
          color: #333;
        }

        .address {
          display: flex;
          align-items: flex-start;
          gap: 0.5rem;
          color: #666;
          line-height: 1.5;
        }

        .contact-section {
          text-align: center;
        }

        .contact-section h2 {
          font-size: 1.5rem;
          font-weight: 700;
          margin-bottom: 2rem;
          color: #333;
        }

        .contact-options {
          display: flex;
          justify-content: center;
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

        @media (max-width: 768px) {
          .tracking-content {
            grid-template-columns: 1fr;
          }

          .order-info {
            flex-direction: column;
            align-items: center;
          }

          .contact-options {
            flex-direction: column;
            align-items: center;
          }

          .timeline::before {
            left: 15px;
          }

          .step-icon {
            width: 30px;
            height: 30px;
          }
        }
      `}</style>
    </div>
  );
};

export default OrderTracking;