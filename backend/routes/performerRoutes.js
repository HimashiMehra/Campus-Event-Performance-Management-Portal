const express = require('express');
const router = express.Router();

const {
  applyForPerformance,
  getMyApplications,
  getAllApplications,
  getEventApplications,
  updateApplicationStatus
} = require('../controllers/performerController');

const { protect, adminOnly } = require('../middleware/authMiddleware');

// Get all applications (Admin) or Apply (Student)
router.route('/')
  .get(protect, adminOnly, getAllApplications)
  .post(protect, applyForPerformance);

router.post('/apply', protect, applyForPerformance);
router.get('/my-applications', protect, getMyApplications);
router.get('/event/:eventId', protect, adminOnly, getEventApplications);
router.patch('/:id/status', protect, adminOnly, updateApplicationStatus);
router.put('/:id/status', protect, adminOnly, updateApplicationStatus);

module.exports = router;
