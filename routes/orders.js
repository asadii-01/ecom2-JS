const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

// Middleware to check if user is authenticated
const requireAuth = (req, res, next) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  next();
};

// Middleware to check if user is admin
const requireAdmin = (req, res, next) => {
  if (!req.session.userId || !req.session.isAdmin) {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
};

// Create new order
router.post('/create', requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId;
    
    // Get cart items
    const cartItems = await Cart.getCart(userId);
    if (cartItems.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    // Calculate total
    const total = await Cart.getCartTotal(userId);

    // Create order
    const orderId = await Order.create(userId, total);

    // Add order items and update stock
    for (const item of cartItems) {
      // Check stock availability
      const product = await Product.findById(item.product_id);
      if (product.stock < item.quantity) {
        return res.status(400).json({ 
          error: `Insufficient stock for ${product.name}. Available: ${product.stock}` 
        });
      }

      // Add order item
      await Order.addOrderItem(orderId, item.product_id, item.quantity, item.price);
      
      // Update product stock
      await Product.updateStock(item.product_id, item.quantity);
    }

    // Clear cart
    await Cart.clearCart(userId);

    const order = await Order.findById(orderId);
    const orderItems = await Order.getOrderItems(orderId);

    res.status(201).json({
      message: 'Order created successfully',
      order,
      items: orderItems
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user's orders
router.get('/my-orders', requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId;
    const orders = await Order.getUserOrders(userId);
    res.json({ orders });
  } catch (error) {
    console.error('Get user orders error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get order details
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.session.userId;
    const isAdmin = req.session.isAdmin;

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Check if user can access this order
    if (!isAdmin && order.user_id !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const orderItems = await Order.getOrderItems(id);
    res.json({ order, items: orderItems });
  } catch (error) {
    console.error('Get order details error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Admin: Get all orders
router.get('/admin/all', requireAdmin, async (req, res) => {
  try {
    const orders = await Order.getAllOrders();
    res.json({ orders });
  } catch (error) {
    console.error('Get all orders error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Admin: Update order status
router.put('/admin/:id/status', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }

    const success = await Order.updateStatus(id, status);
    if (!success) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const order = await Order.findById(id);
    res.json({
      message: 'Order status updated successfully',
      order
    });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Admin: Get order statistics
router.get('/admin/stats', requireAdmin, async (req, res) => {
  try {
    const stats = await Order.getOrderStats();
    const recentOrders = await Order.getRecentOrders(5);
    
    res.json({ stats, recentOrders });
  } catch (error) {
    console.error('Get order stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router; 