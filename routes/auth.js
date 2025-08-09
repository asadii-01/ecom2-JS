const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/authController');

// Middleware to check if user is authenticated
const requireAuth = (req, res, next) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  next();
};

// Public routes
router.post('/signup', AuthController.signup);
router.post('/login', AuthController.login);
router.post('/logout', AuthController.logout);
router.get('/check', AuthController.checkAuth);

// Protected routes
router.get('/profile', requireAuth, AuthController.getProfile);
router.put('/profile', requireAuth, AuthController.updateProfile);
router.put('/change-password', requireAuth, AuthController.changePassword);

module.exports = router; 