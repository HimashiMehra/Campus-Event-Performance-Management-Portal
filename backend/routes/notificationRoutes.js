const express = require('express');
const router = express.Router();
const {
  getUserNotifications,
  markAsRead,
  clearNotifications
} = require('../controllers/notificationController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', getUserNotifications);
router.put('/:id/read', markAsRead);
router.patch('/:id/read', markAsRead);
router.delete('/', clearNotifications);

module.exports = router;
