const express = require('express');
const router = express.Router();
const {
  addSession,
  getEventSessions,
  updateSession,
  deleteSession
} = require('../controllers/sessionController');
const { protect, admin } = require('../middleware/authMiddleware');

// Public routes to view sessions (by query ?event=... or param /event/:eventId)
router.get('/', getEventSessions);
router.get('/event/:eventId', getEventSessions);

// Admin protected routes
router.post('/', protect, admin, addSession);
router.put('/:id', protect, admin, updateSession);
router.delete('/:id', protect, admin, deleteSession);

module.exports = router;
