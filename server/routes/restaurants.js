const express = require('express');
const Restaurant = require('../models/Restaurant');
const auth = require('../middleware/auth');
const router = express.Router();

// Get all restaurants with filters
router.get('/', async (req, res) => {
  try {
    const { cuisine, rating, search, sortBy, lat, lng } = req.query;
    let query = {};
    
    if (cuisine) query.cuisine = { $in: cuisine.split(',') };
    if (rating) query.rating = { $gte: parseFloat(rating) };
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { cuisine: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    let restaurants = await Restaurant.find(query).populate('owner', 'name phone');
    
    // Sort by distance if coordinates provided
    if (lat && lng) {
      restaurants = restaurants.map(restaurant => {
        const distance = calculateDistance(
          parseFloat(lat), parseFloat(lng),
          restaurant.address.coordinates.lat, restaurant.address.coordinates.lng
        );
        return { ...restaurant.toObject(), distance };
      }).sort((a, b) => a.distance - b.distance);
    }
    
    // Apply sorting
    if (sortBy === 'rating') restaurants.sort((a, b) => b.rating - a.rating);
    if (sortBy === 'deliveryTime') restaurants.sort((a, b) => a.deliveryTime.localeCompare(b.deliveryTime));
    
    res.json(restaurants);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get restaurant by ID
router.get('/:id', async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id).populate('owner', 'name phone');
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }
    res.json(restaurant);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create restaurant (restaurant owners only)
router.post('/', auth, async (req, res) => {
  try {
    const restaurant = new Restaurant({
      ...req.body,
      owner: req.userId
    });
    await restaurant.save();
    res.status(201).json(restaurant);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Helper function to calculate distance
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

module.exports = router;