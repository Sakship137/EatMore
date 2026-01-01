import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiPlus, FiMinus, FiTrash2, FiShoppingBag } from 'react-icons/fi';
import { motion } from 'framer-motion';

const Cart = () => {
  const { cartItems, restaurant, updateQuantity, removeFromCart, clearCart, getCartTotal } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState({
    street: '',
    city: '',
    state: '',
    zipCode: '',
    coordinates: { lat: 0, lng: 0 }
  });

  const deliveryFee = restaurant?.deliveryFee || 50;
  const tax = Math.round(getCartTotal() * 0.05); // 5% tax
  const total = getCartTotal() + deliveryFee + tax;

  const handleQuantityChange = (itemId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(itemId);
    } else {
      updateQuantity(itemId, newQuantity);
    }
  };

  const handleCheckout = async () => {
    if (!user) {
      toast.error('Please login to place an order');
      navigate('/login');
      return;
    }

    if (!deliveryAddress.street || !deliveryAddress.city) {
      toast.error('Please enter delivery address');
      return;
    }

    setLoading(true);
    try {
      const orderData = {
        restaurant: restaurant._id,
        items: cartItems.map(item => ({
          menuItem: item._id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          specialInstructions: item.specialInstructions || ''
        })),
        subtotal: getCartTotal(),
        deliveryFee,
        tax,
        total,
        deliveryAddress,
        paymentMethod: 'cash',
        specialInstructions: '',
        contactNumber: user.phone
      };

      const response = await axios.post('/api/orders', orderData);
      
      toast.success('Order placed successfully!');
      clearCart();
      navigate(`/track/${response.data._id}`);
    } catch (error) {
      console.error('Error placing order:', error);
      toast.error('Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="empty-cart">
        <div className="container">
          <motion.div 
            className="empty-cart-content"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <FiShoppingBag className="empty-cart-icon" />
            <h2>Your cart is empty</h2>
            <p>Add some delicious items to get started!</p>
            <button 
              onClick={() => navigate('/')}
              className="btn btn-primary"
            >
              Browse Restaurants
            </button>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="container">
        <motion.h1 
          className="page-title"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          Your Cart
        </motion.h1>

        <div className="cart-content">
          {/* Cart Items */}
          <motion.div 
            className="cart-items card"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="restaurant-header">
              <h2>{restaurant?.name}</h2>
              <p>{restaurant?.address?.city}</p>
            </div>

            <div className="items-list">
              {cartItems.map((item, index) => (
                <motion.div 
                  key={item._id}
                  className="cart-item"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <img 
                    src={item.image || '/api/placeholder/80/80'} 
                    alt={item.name}
                    className="item-image"
                  />
                  
                  <div className="item-details">
                    <h4 className="item-name">{item.name}</h4>
                    <p className="item-price">₹{item.price}</p>
                  </div>
                  
                  <div className="quantity-controls">
                    <button 
                      onClick={() => handleQuantityChange(item._id, item.quantity - 1)}
                      className="quantity-btn"
                    >
                      <FiMinus />
                    </button>
                    <span className="quantity-display">{item.quantity}</span>
                    <button 
                      onClick={() => handleQuantityChange(item._id, item.quantity + 1)}
                      className="quantity-btn"
                    >
                      <FiPlus />
                    </button>
                  </div>
                  
                  <div className="item-total">
                    ₹{item.price * item.quantity}
                  </div>
                  
                  <button 
                    onClick={() => removeFromCart(item._id)}
                    className="remove-btn"
                  >
                    <FiTrash2 />
                  </button>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Order Summary */}
          <motion.div 
            className="order-summary card"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <h2>Order Summary</h2>
            
            <div className="summary-details">
              <div className="summary-row">
                <span>Subtotal</span>
                <span>₹{getCartTotal()}</span>
              </div>
              <div className="summary-row">
                <span>Delivery Fee</span>
                <span>₹{deliveryFee}</span>
              </div>
              <div className="summary-row">
                <span>Tax (5%)</span>
                <span>₹{tax}</span>
              </div>
              <div className="summary-row total">
                <span>Total</span>
                <span>₹{total}</span>
              </div>
            </div>

            <div className="delivery-address-form">
              <h3>Delivery Address</h3>
              <input
                type="text"
                placeholder="Street Address"
                value={deliveryAddress.street}
                onChange={(e) => setDeliveryAddress({...deliveryAddress, street: e.target.value})}
                className="address-input"
              />
              <div className="address-row">
                <input
                  type="text"
                  placeholder="City"
                  value={deliveryAddress.city}
                  onChange={(e) => setDeliveryAddress({...deliveryAddress, city: e.target.value})}
                  className="address-input"
                />
                <input
                  type="text"
                  placeholder="State"
                  value={deliveryAddress.state}
                  onChange={(e) => setDeliveryAddress({...deliveryAddress, state: e.target.value})}
                  className="address-input"
                />
              </div>
              <input
                type="text"
                placeholder="ZIP Code"
                value={deliveryAddress.zipCode}
                onChange={(e) => setDeliveryAddress({...deliveryAddress, zipCode: e.target.value})}
                className="address-input"
              />
            </div>

            <button 
              onClick={handleCheckout}
              disabled={loading}
              className="btn btn-primary checkout-btn"
            >
              {loading ? 'Placing Order...' : `Place Order - ₹${total}`}
            </button>
          </motion.div>
        </div>
      </div>

      <style jsx>{`
        .cart-page {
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

        .empty-cart {
          min-height: 60vh;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .empty-cart-content {
          text-align: center;
          max-width: 400px;
        }

        .empty-cart-icon {
          font-size: 4rem;
          color: #ccc;
          margin-bottom: 2rem;
        }

        .empty-cart-content h2 {
          font-size: 2rem;
          margin-bottom: 1rem;
          color: #333;
        }

        .empty-cart-content p {
          color: #666;
          margin-bottom: 2rem;
        }

        .cart-content {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 2rem;
        }

        .restaurant-header {
          border-bottom: 2px solid #f0f0f0;
          padding-bottom: 1rem;
          margin-bottom: 2rem;
        }

        .restaurant-header h2 {
          font-size: 1.5rem;
          font-weight: 700;
          margin-bottom: 0.5rem;
          color: #333;
        }

        .restaurant-header p {
          color: #666;
        }

        .items-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .cart-item {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem;
          background: rgba(255, 255, 255, 0.8);
          border-radius: 15px;
          transition: all 0.3s ease;
        }

        .cart-item:hover {
          background: rgba(255, 255, 255, 0.95);
          transform: translateX(5px);
        }

        .item-image {
          width: 80px;
          height: 80px;
          object-fit: cover;
          border-radius: 10px;
          flex-shrink: 0;
        }

        .item-details {
          flex: 1;
        }

        .item-name {
          font-size: 1.1rem;
          font-weight: 600;
          margin-bottom: 0.5rem;
          color: #333;
        }

        .item-price {
          color: #667eea;
          font-weight: 600;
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
          width: 30px;
          height: 30px;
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
          min-width: 30px;
          text-align: center;
        }

        .item-total {
          font-weight: 700;
          font-size: 1.1rem;
          color: #333;
          min-width: 80px;
          text-align: right;
        }

        .remove-btn {
          background: none;
          border: none;
          color: #ff6b6b;
          cursor: pointer;
          padding: 0.5rem;
          border-radius: 50%;
          transition: all 0.3s ease;
        }

        .remove-btn:hover {
          background: rgba(255, 107, 107, 0.1);
          transform: scale(1.1);
        }

        .order-summary h2 {
          font-size: 1.5rem;
          font-weight: 700;
          margin-bottom: 2rem;
          color: #333;
        }

        .summary-details {
          margin-bottom: 2rem;
        }

        .summary-row {
          display: flex;
          justify-content: space-between;
          padding: 0.75rem 0;
          border-bottom: 1px solid #f0f0f0;
        }

        .summary-row.total {
          border-top: 2px solid #f0f0f0;
          border-bottom: none;
          font-weight: 700;
          font-size: 1.2rem;
          color: #333;
          margin-top: 1rem;
        }

        .delivery-address-form {
          margin-bottom: 2rem;
        }

        .delivery-address-form h3 {
          font-size: 1.2rem;
          font-weight: 600;
          margin-bottom: 1rem;
          color: #333;
        }

        .address-input {
          width: 100%;
          padding: 0.75rem;
          border: 2px solid rgba(102, 126, 234, 0.2);
          border-radius: 10px;
          margin-bottom: 1rem;
          outline: none;
          transition: border-color 0.3s ease;
        }

        .address-input:focus {
          border-color: #667eea;
        }

        .address-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }

        .checkout-btn {
          width: 100%;
          padding: 1rem;
          font-size: 1.1rem;
          font-weight: 700;
        }

        .checkout-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        @media (max-width: 768px) {
          .cart-content {
            grid-template-columns: 1fr;
          }

          .cart-item {
            flex-direction: column;
            text-align: center;
          }

          .item-image {
            width: 100%;
            height: 150px;
          }

          .quantity-controls {
            justify-content: center;
          }

          .address-row {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default Cart;