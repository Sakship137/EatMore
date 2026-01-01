const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  menuItem: { type: mongoose.Schema.Types.ObjectId, required: true },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true },
  specialInstructions: String
});

const orderSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  items: [orderItemSchema],
  subtotal: { type: Number, required: true },
  deliveryFee: { type: Number, required: true },
  tax: { type: Number, required: true },
  total: { type: Number, required: true },
  status: {
    type: String,
    enum: ['placed', 'confirmed', 'preparing', 'ready', 'picked_up', 'on_the_way', 'delivered', 'cancelled'],
    default: 'placed'
  },
  deliveryAddress: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zipCode: { type: String, required: true },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true }
    }
  },
  deliveryPartner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  estimatedDeliveryTime: Date,
  actualDeliveryTime: Date,
  paymentMethod: { type: String, enum: ['cash', 'card', 'upi'], default: 'cash' },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
  trackingUpdates: [{
    status: String,
    timestamp: { type: Date, default: Date.now },
    message: String,
    location: {
      lat: Number,
      lng: Number
    }
  }],
  specialInstructions: String,
  contactNumber: String
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);