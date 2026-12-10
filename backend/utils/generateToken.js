const jwt = require('jsonwebtoken');

/**
 * Generate a signed JWT token containing userId and role
 * @param {string} userId - User ID
 * @param {string} role - User role ('student' or 'admin')
 * @returns {string} Signed JWT token
 */
const generateToken = (userId, role) => {
  return jwt.sign(
    { id: userId, role },
    process.env.JWT_SECRET || 'supersecretjwtkey_change_in_production',
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    }
  );
};

module.exports = generateToken;
