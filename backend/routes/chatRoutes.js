const express = require('express');
const router = express.Router();
const { handleChatQuery } = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

// Route can be accessed publicly or with optional authentication header
router.post('/', (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    return protect(req, res, next);
  }
  next();
}, handleChatQuery);

module.exports = router;
