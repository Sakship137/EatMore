const express = require('express');
const Review = require('../models/Review');
const Restaurant = require('../models/Restaurant');
const auth = require('../middleware/auth');
const router = express.Router();

// Create review
router.post('/', auth, async (req, res) => {
  try {
    const review = new Review({
      ...req.body,
      customer: req.userId
    });
    
    await review.save();
    await review.populate('customer', 'name avatar');
    
    // Update restaurant rating
    await updateRestaurantRating(review.restaurant);
    
    res.status(201).json(review);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get reviews for restaurant
router.get('/restaurant/:restaurantId', async (req, res) => {
  try {
    const { page = 1, limit = 10, rating, sortBy = 'createdAt' } = req.query;
    let query = { restaurant: req.params.restaurantId };
    
    if (rating) query.rating = { $gte: parseInt(rating) };
    
    const reviews = await Review.find(query)
      .populate('customer', 'name avatar')
      .sort({ [sortBy]: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Review.countDocuments(query);
    
    res.json({
      reviews,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get reviews for menu item
router.get('/item/:itemId', async (req, res) => {
  try {
    const reviews = await Review.find({ menuItem: req.params.itemId })
      .populate('customer', 'name avatar')
      .sort({ createdAt: -1 });
    
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Mark review as helpful
router.post('/:id/helpful', auth, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    
    const isHelpful = review.helpful.includes(req.userId);
    if (isHelpful) {
      review.helpful = review.helpful.filter(id => id.toString() !== req.userId);
    } else {
      review.helpful.push(req.userId);
    }
    
    await review.save();
    res.json({ helpful: review.helpful.length, isHelpful: !isHelpful });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Helper function to update restaurant rating
async function updateRestaurantRating(restaurantId) {
  const reviews = await Review.find({ restaurant: restaurantId });
  const avgRating = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
  
  await Restaurant.findByIdAndUpdate(restaurantId, {
    rating: Math.round(avgRating * 10) / 10,
    reviewCount: reviews.length
  });
}

module.exports = router;