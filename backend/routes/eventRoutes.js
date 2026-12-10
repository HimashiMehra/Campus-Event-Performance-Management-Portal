const express = require('express');
const router = express.Router();
const {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  getAnalyticsSummary
} = require('../controllers/eventController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// Admin analytics route (must be before /:id)
router.get('/analytics/summary', protect, adminOnly, getAnalyticsSummary);

// Public routes
router.get('/', getAllEvents);
router.get('/:id', getEventById);

// Admin-only protected routes
router.post('/', protect, adminOnly, createEvent);
router.patch('/:id', protect, adminOnly, updateEvent);
router.put('/:id', protect, adminOnly, updateEvent);
router.delete('/:id', protect, adminOnly, deleteEvent);

module.exports = router;
