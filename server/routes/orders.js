const express = require('express');
const Order = require('../models/Order');
const Restaurant = require('../models/Restaurant');
const auth = require('../middleware/auth');
const router = express.Router();

// Create order
router.post('/', auth, async (req, res) => {
  try {
    const order = new Order({
      ...req.body,
      customer: req.userId
    });
    
    await order.save();
    await order.populate('restaurant', 'name phone whatsapp');
    
    // Emit real-time update
    const io = req.app.get('io');
    io.to(order._id.toString()).emit('orderUpdate', {
      orderId: order._id,
      status: order.status,
      message: 'Order placed successfully!'
    });
    
    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user orders
router.get('/my-orders', auth, async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.userId })
      .populate('restaurant', 'name images phone whatsapp')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get order by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('restaurant', 'name phone whatsapp address')
      .populate('deliveryPartner', 'name phone');
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update order status
router.patch('/:id/status', auth, async (req, res) => {
  try {
    const { status, message, location } = req.body;
    
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    order.status = status;
    order.trackingUpdates.push({
      status,
      message,
      location,
      timestamp: new Date()
    });
    
    if (status === 'delivered') {
      order.actualDeliveryTime = new Date();
    }
    
    await order.save();
    
    // Emit real-time update
    const io = req.app.get('io');
    io.to(order._id.toString()).emit('orderUpdate', {
      orderId: order._id,
      status: order.status,
      message,
      location,
      trackingUpdates: order.trackingUpdates
    });
    
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;