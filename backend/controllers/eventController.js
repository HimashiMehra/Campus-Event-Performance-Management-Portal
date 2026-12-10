const Event = require('../models/Event');
const AttendeeRegistration = require('../models/AttendeeRegistration');
const PerformerApplication = require('../models/PerformerApplication');

// @desc    Create a new event
// @route   POST /api/events
// @access  Private (Admin only)
const createEvent = async (req, res) => {
  try {
    const {
      title,
      type,
      description,
      venue,
      startTime,
      endTime,
      imageUrl,
      sessionType,
      speakerName,
      speakerBio,
      track,
      level,
      seatCapacity,
      totalPerformanceWindowMinutes
    } = req.body;

    // Basic validation for required fields
    if (!title || !type || !description || !venue || !startTime || !endTime) {
      return res.status(400).json({
        status: 'fail',
        message: 'Please provide all required fields: title, type, description, venue, startTime, endTime'
      });
    }

    const userId = req.user ? (req.user.id || req.user._id) : null;
    if (!userId) {
      return res.status(401).json({
        status: 'fail',
        message: 'User authentication required'
      });
    }

    const event = await Event.create({
      title,
      type,
      description,
      venue,
      startTime,
      endTime,
      imageUrl: imageUrl || '',
      sessionType,
      speakerName,
      speakerBio,
      track,
      level,
      seatCapacity,
      totalPerformanceWindowMinutes,
      createdBy: userId
    });

    return res.status(201).json({
      status: 'success',
      message: 'Event created successfully',
      data: event
    });
  } catch (error) {
    console.error('Create Event Error:', error.message);
    return res.status(400).json({
      status: 'fail',
      message: error.message || 'Error creating event'
    });
  }
};

// @desc    Get all events with optional type, status, and search filtering
// @route   GET /api/events
// @access  Public
const getAllEvents = async (req, res) => {
  try {
    const { type, status, search } = req.query;
    let filter = {};

    // Filter by type if provided (conference or cultural)
    if (type && type !== 'all') {
      filter.type = type;
    }

    // Filter by keyword search if provided
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ title: regex }, { venue: regex }, { description: regex }];
    }

    let events = await Event.find(filter).sort({ startTime: 1 }).populate('createdBy', 'name email');

    // Filter by virtual field 'status' (upcoming, live, past) if requested
    if (status && status !== 'all') {
      events = events.filter((event) => event.status === status);
    }

    return res.status(200).json({
      status: 'success',
      count: events.length,
      data: events
    });
  } catch (error) {
    console.error('Get All Events Error:', error.message);
    return res.status(500).json({
      status: 'error',
      message: error.message || 'Internal Server Error'
    });
  }
};

// @desc    Get single event by ID
// @route   GET /api/events/:id
// @access  Public
const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('createdBy', 'name email');

    if (!event) {
      return res.status(404).json({
        status: 'fail',
        message: 'Event not found'
      });
    }

    return res.status(200).json({
      status: 'success',
      data: event
    });
  } catch (error) {
    console.error('Get Event By ID Error:', error.message);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        status: 'fail',
        message: 'Event not found'
      });
    }
    return res.status(500).json({
      status: 'error',
      message: error.message || 'Internal Server Error'
    });
  }
};

// @desc    Update an event by ID
// @route   PATCH /api/events/:id or PUT /api/events/:id
// @access  Private (Admin only)
const updateEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!event) {
      return res.status(404).json({
        status: 'fail',
        message: 'Event not found'
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Event updated successfully',
      data: event
    });
  } catch (error) {
    console.error('Update Event Error:', error.message);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        status: 'fail',
        message: 'Event not found'
      });
    }
    return res.status(400).json({
      status: 'fail',
      message: error.message || 'Error updating event'
    });
  }
};

// @desc    Delete an event by ID
// @route   DELETE /api/events/:id
// @access  Private (Admin only)
const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);

    if (!event) {
      return res.status(404).json({
        status: 'fail',
        message: 'Event not found'
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Event deleted successfully'
    });
  } catch (error) {
    console.error('Delete Event Error:', error.message);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        status: 'fail',
        message: 'Event not found'
      });
    }
    return res.status(500).json({
      status: 'error',
      message: error.message || 'Internal Server Error'
    });
  }
};

// @desc    Get admin analytics summary (registrations, performance breakdown, approval stats, time-slot tracker)
// @route   GET /api/events/analytics/summary
// @access  Private (Admin only)
const getAnalyticsSummary = async (req, res) => {
  try {
    const [events, registrations, applications] = await Promise.all([
      Event.find().sort({ startTime: 1 }),
      AttendeeRegistration.find().select('event'),
      PerformerApplication.find()
    ]);

    const regCountByEvent = {};
    registrations.forEach((reg) => {
      const key = String(reg.event);
      regCountByEvent[key] = (regCountByEvent[key] || 0) + 1;
    });

    const registrationsPerEvent = events.map((evt) => ({
      eventId: evt._id,
      title: evt.title.length > 22 ? `${evt.title.slice(0, 22)}...` : evt.title,
      fullTitle: evt.title,
      type: evt.type,
      status: evt.status,
      registrations: regCountByEvent[String(evt._id)] ?? evt.registeredCount ?? 0,
      capacity: evt.seatCapacity || 100
    }));

    const categoryCounts = {};
    const approvalStats = { approved: 0, rejected: 0, pending: 0 };

    applications.forEach((app) => {
      const cat = app.performanceCategory || app.performanceType || 'Other';
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
      if (app.status === 'approved') approvalStats.approved += 1;
      else if (app.status === 'rejected') approvalStats.rejected += 1;
      else approvalStats.pending += 1;
    });

    const performanceTypeBreakdown = Object.entries(categoryCounts).map(([name, value]) => ({
      name,
      value
    }));

    const culturalEvents = events.filter((e) => e.type === 'cultural');
    const timeSlotSummary = culturalEvents.map((evt) => {
      const evtApps = applications.filter(
        (a) => String(a.event) === String(evt._id) && a.status === 'approved'
      );
      const allocatedMinutes = evtApps.reduce((sum, a) => sum + (a.durationMinutes || 0), 0);
      const totalWindowMinutes = evt.totalPerformanceWindowMinutes || 180;
      return {
        eventId: evt._id,
        title: evt.title,
        totalWindowMinutes,
        allocatedMinutes,
        remainingMinutes: Math.max(0, totalWindowMinutes - allocatedMinutes),
        approvedCount: evtApps.length
      };
    });

    return res.status(200).json({
      status: 'success',
      data: {
        totals: {
          events: events.length,
          registrations: registrations.length,
          applications: applications.length,
          approvedPerformers: approvalStats.approved,
          pendingReviews: approvalStats.pending
        },
        registrationsPerEvent,
        performanceTypeBreakdown,
        approvalStats,
        timeSlotSummary
      }
    });
  } catch (error) {
    console.error('Analytics Summary Error:', error.message);
    return res.status(500).json({
      status: 'error',
      message: error.message || 'Internal Server Error'
    });
  }
};

module.exports = {
  createEvent,
  getAllEvents,
  getEvents: getAllEvents, // Alias for backwards compatibility
  getEventById,
  updateEvent,
  deleteEvent,
  getAnalyticsSummary
};
