const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');

// Middleware to check if user is admin
const requireAdmin = (req, res, next) => {
  if (!req.session.userId || !req.session.isAdmin) {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
};

// Get admin dashboard stats
router.get('/dashboard', requireAdmin, async (req, res) => {
  try {
    // Get order statistics
    const orderStats = await Order.getOrderStats();
    
    // Get low stock products
    const lowStockProducts = await Product.getLowStock(10);
    
    // Get recent orders
    const recentOrders = await Order.getRecentOrders(5);
    
    // Get all users count
    const users = await User.getAllUsers();
    
    res.json({
      orderStats,
      lowStockProducts,
      recentOrders,
      totalUsers: users.length
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all users (admin only)
router.get('/users', requireAdmin, async (req, res) => {
  try {
    const users = await User.getAllUsers();
    res.json({ users });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get low stock products
router.get('/low-stock', requireAdmin, async (req, res) => {
  try {
    const threshold = req.query.threshold ? parseInt(req.query.threshold) : 10;
    const products = await Product.getLowStock(threshold);
    res.json({ products });
  } catch (error) {
    console.error('Get low stock products error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get recent orders
router.get('/recent-orders', requireAdmin, async (req, res) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit) : 10;
    const orders = await Order.getRecentOrders(limit);
    res.json({ orders });
  } catch (error) {
    console.error('Get recent orders error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router; 