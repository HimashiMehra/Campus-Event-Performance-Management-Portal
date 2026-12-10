const express = require('express');
const router = express.Router({ mergeParams: true });

const {
  registerAttendee,
  getRegistrationsForEvent,
  getMyRegistrations,
  cancelRegistration
} = require('../controllers/attendeeController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// Route for current user's registrations
router.get('/my-registrations', protect, getMyRegistrations);

// Public/Private route: Register for an event
router.post('/', (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    return protect(req, res, next);
  }
  next();
}, registerAttendee);

// Admin-only route: Get all registrations for a specific event
router.get('/', protect, adminOnly, getRegistrationsForEvent);

// Cancel registration
router.delete('/:id', protect, cancelRegistration);

module.exports = router;
