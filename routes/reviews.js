const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');

// Middleware to check if user is authenticated
const requireAuth = (req, res, next) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  next();
};

// Get reviews for a product
router.get('/product/:productId', async (req, res) => {
  try {
    const { productId } = req.params;
    
    const query = `
      SELECT r.*, u.name as user_name 
      FROM reviews r 
      JOIN users u ON r.user_id = u.id 
      WHERE r.product_id = ? 
      ORDER BY r.created_at DESC
    `;
    
    const [reviews] = await pool.execute(query, [productId]);
    res.json({ reviews });
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add a review
router.post('/', requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId;
    const { productId, rating, comment } = req.body;

    if (!productId || !rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Product ID and valid rating (1-5) are required' });
    }

    // Check if user already reviewed this product
    const checkQuery = 'SELECT id FROM reviews WHERE user_id = ? AND product_id = ?';
    const [existingReviews] = await pool.execute(checkQuery, [userId, productId]);
    
    if (existingReviews.length > 0) {
      return res.status(400).json({ error: 'You have already reviewed this product' });
    }

    const query = `
      INSERT INTO reviews (user_id, product_id, rating, comment, created_at) 
      VALUES (?, ?, ?, ?, NOW())
    `;
    
    const [result] = await pool.execute(query, [userId, productId, rating, comment]);
    
    res.status(201).json({
      message: 'Review added successfully',
      reviewId: result.insertId
    });
  } catch (error) {
    console.error('Add review error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update a review
router.put('/:id', requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId;
    const { id } = req.params;
    const { rating, comment } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Valid rating (1-5) is required' });
    }

    // Check if review exists and belongs to user
    const checkQuery = 'SELECT id FROM reviews WHERE id = ? AND user_id = ?';
    const [existingReview] = await pool.execute(checkQuery, [id, userId]);
    
    if (existingReview.length === 0) {
      return res.status(404).json({ error: 'Review not found or access denied' });
    }

    const query = 'UPDATE reviews SET rating = ?, comment = ? WHERE id = ?';
    const [result] = await pool.execute(query, [rating, comment, id]);
    
    res.json({ message: 'Review updated successfully' });
  } catch (error) {
    console.error('Update review error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete a review
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId;
    const { id } = req.params;

    // Check if review exists and belongs to user
    const checkQuery = 'SELECT id FROM reviews WHERE id = ? AND user_id = ?';
    const [existingReview] = await pool.execute(checkQuery, [id, userId]);
    
    if (existingReview.length === 0) {
      return res.status(404).json({ error: 'Review not found or access denied' });
    }

    const query = 'DELETE FROM reviews WHERE id = ?';
    const [result] = await pool.execute(query, [id]);
    
    res.json({ message: 'Review deleted successfully' });
  } catch (error) {
    console.error('Delete review error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get average rating for a product
router.get('/product/:productId/average', async (req, res) => {
  try {
    const { productId } = req.params;
    
    const query = `
      SELECT AVG(rating) as average_rating, COUNT(*) as total_reviews 
      FROM reviews 
      WHERE product_id = ?
    `;
    
    const [result] = await pool.execute(query, [productId]);
    const avgRating = result[0].average_rating || 0;
    const totalReviews = result[0].total_reviews || 0;
    
    res.json({ 
      averageRating: parseFloat(avgRating.toFixed(1)),
      totalReviews 
    });
  } catch (error) {
    console.error('Get average rating error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router; 