const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  image: { type: String, required: true },
  category: { type: String, required: true },
  isVeg: { type: Boolean, default: true },
  isAvailable: { type: Boolean, default: true },
  preparationTime: { type: Number, default: 30 }, // in minutes
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 }
});

const restaurantSchema = new mongoose.Schema({
  name: { type: String, required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  description: { type: String, required: true },
  cuisine: [{ type: String, required: true }],
  address: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zipCode: { type: String, required: true },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true }
    }
  },
  phone: { type: String, required: true },
  whatsapp: { type: String, required: true },
  email: { type: String, required: true },
  images: [String],
  menu: [menuItemSchema],
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  deliveryTime: { type: String, default: '30-45 mins' },
  deliveryFee: { type: Number, default: 50 },
  minimumOrder: { type: Number, default: 200 },
  isOpen: { type: Boolean, default: true },
  openingHours: {
    open: { type: String, default: '09:00' },
    close: { type: String, default: '23:00' }
  },
  tags: [String],
  offers: [{
    title: String,
    description: String,
    discount: Number,
    validUntil: Date
  }]
}, { timestamps: true });

module.exports = mongoose.model('Restaurant', restaurantSchema);