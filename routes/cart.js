const express = require('express');
const router = express.Router();
const Cart = require('../models/Cart');

// Middleware to check if user is authenticated
const requireAuth = (req, res, next) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  next();
};

// Get user's cart
router.get('/', requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId;
    const cartItems = await Cart.getCart(userId);
    const total = await Cart.getCartTotal(userId);
    
    res.json({ cartItems, total });
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add item to cart
router.post('/add', requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId;
    const { productId, quantity } = req.body;

    if (!productId || !quantity) {
      return res.status(400).json({ error: 'Product ID and quantity are required' });
    }

    await Cart.addItem(userId, productId, parseInt(quantity));
    const cartItems = await Cart.getCart(userId);
    const total = await Cart.getCartTotal(userId);

    res.json({ 
      message: 'Item added to cart',
      cartItems,
      total
    });
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update cart item quantity
router.put('/update/:productId', requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId;
    const { productId } = req.params;
    const { quantity } = req.body;

    if (quantity === undefined) {
      return res.status(400).json({ error: 'Quantity is required' });
    }

    await Cart.updateQuantity(userId, productId, parseInt(quantity));
    const cartItems = await Cart.getCart(userId);
    const total = await Cart.getCartTotal(userId);

    res.json({ 
      message: 'Cart updated',
      cartItems,
      total
    });
  } catch (error) {
    console.error('Update cart error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Remove item from cart
router.delete('/remove/:productId', requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId;
    const { productId } = req.params;

    await Cart.removeItem(userId, productId);
    const cartItems = await Cart.getCart(userId);
    const total = await Cart.getCartTotal(userId);

    res.json({ 
      message: 'Item removed from cart',
      cartItems,
      total
    });
  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Clear cart
router.delete('/clear', requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId;
    await Cart.clearCart(userId);

    res.json({ 
      message: 'Cart cleared',
      cartItems: [],
      total: 0
    });
  } catch (error) {
    console.error('Clear cart error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router; 