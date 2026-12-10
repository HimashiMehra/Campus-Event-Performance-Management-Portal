const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Middleware to protect routes by verifying JWT token
 */
const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Extract token from "Bearer <token>"
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'supersecretjwtkey_change_in_production'
      );

      // Load full user document (excluding password) so downstream controllers have _id, name, email, course, role
      const user = await User.findById(decoded.id).select('-password');
      if (!user) {
        return res.status(401).json({
          status: 'fail',
          message: 'Not authorized, user no longer exists'
        });
      }

      req.user = user;
      return next();
    } catch (error) {
      console.error('JWT Verification Error:', error.message);
      return res.status(401).json({
        status: 'fail',
        message: 'Not authorized, token invalid or expired'
      });
    }
  }

  return res.status(401).json({
    status: 'fail',
    message: 'Not authorized, no token provided'
  });
};

/**
 * Middleware to restrict access to admin users only
 * Must run after protect middleware
 */
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  } else {
    return res.status(403).json({
      status: 'fail',
      message: 'Access denied - admin only'
    });
  }
};

module.exports = {
  protect,
  adminOnly,
  admin: adminOnly // Alias for backwards compatibility with existing route handlers
};
