const AttendeeRegistration = require('../models/AttendeeRegistration');
const Event = require('../models/Event');
const Notification = require('../models/Notification');
const sendEmail = require('../utils/emailService');

// @desc    Register attendee for an event
// @route   POST /api/events/:eventId/attendees or POST /api/attendees
// @access  Public / Private
const registerAttendee = async (req, res) => {
  try {
    const eventId = req.params.eventId || req.body.eventId;
    let name = req.body.name || (req.user ? req.user.name : null);
    let email = req.body.email || (req.user ? req.user.email : null);
    let course = req.body.course || (req.user ? req.user.course : '');

    // Validate name and email presence
    if (!name || !email) {
      return res.status(400).json({
        status: 'fail',
        message: 'Please provide both name and email for registration'
      });
    }

    // 1. Check if event exists
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({
        status: 'fail',
        message: 'Event not found'
      });
    }

    // 2. Check for duplicate registration (same event + same email)
    const existingRegistration = await AttendeeRegistration.findOne({
      event: eventId,
      email: email.toLowerCase()
    });

    if (existingRegistration) {
      return res.status(400).json({
        status: 'fail',
        message: 'You are already registered for this event'
      });
    }

    // 3. Enforce seat capacity when configured
    if (event.seatCapacity) {
      const currentCount = await AttendeeRegistration.countDocuments({ event: eventId });
      if (currentCount >= event.seatCapacity) {
        return res.status(400).json({
          status: 'fail',
          message: 'Event has reached full seat capacity'
        });
      }
    }

    // 4. Create the registration record and increment event registeredCount
    const registration = await AttendeeRegistration.create({
      event: eventId,
      name,
      email: email.toLowerCase(),
      course: course || '',
      registeredAt: Date.now()
    });

    await Event.findByIdAndUpdate(eventId, { $inc: { registeredCount: 1 } });

    // 5. Create in-app notification for logged-in user
    if (req.user && req.user._id) {
      await Notification.create({
        recipient: req.user._id,
        title: `Registration Confirmed: ${event.title}`,
        message: `You are registered for "${event.title}" at ${event.venue}. Ticket ID: ${registration._id}`,
        type: 'confirmation'
      });
    }

    // 6. Send confirmation email (non-blocking if SMTP credentials aren't configured)
    sendEmail({
      email,
      subject: `Registration Confirmation - ${event.title}`,
      message: `Hi ${name}, your registration for ${event.title} at ${event.venue} is confirmed!`,
      html: `<p>Hi <strong>${name}</strong>,</p><p>Your registration for <strong>${event.title}</strong> at ${event.venue} has been confirmed!</p>`
    });

    return res.status(201).json({
      status: 'success',
      message: 'Registration successful',
      data: registration
    });
  } catch (error) {
    console.error('Register Attendee Error:', error.message);
    return res.status(500).json({
      status: 'error',
      message: error.message || 'Internal Server Error'
    });
  }
};

// @desc    Get all attendee registrations for an event (Admin only)
// @route   GET /api/events/:eventId/attendees
// @access  Private (Admin only)
const getRegistrationsForEvent = async (req, res) => {
  try {
    const { eventId } = req.params;

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({
        status: 'fail',
        message: 'Event not found'
      });
    }

    const registrations = await AttendeeRegistration.find({ event: eventId })
      .sort({ registeredAt: -1 });

    return res.status(200).json({
      status: 'success',
      count: registrations.length,
      data: registrations
    });
  } catch (error) {
    console.error('Get Registrations Error:', error.message);
    return res.status(500).json({
      status: 'error',
      message: error.message || 'Internal Server Error'
    });
  }
};

// @desc    Get current user's registered events
// @route   GET /api/attendees/my-registrations
// @access  Private
const getMyRegistrations = async (req, res) => {
  try {
    const userEmail = req.user ? req.user.email : null;
    if (!userEmail) {
      return res.status(401).json({ status: 'fail', message: 'Unauthorized' });
    }

    const registrations = await AttendeeRegistration.find({ email: userEmail.toLowerCase() })
      .populate('event')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      status: 'success',
      count: registrations.length,
      data: registrations
    });
  } catch (error) {
    console.error('Get My Registrations Error:', error.message);
    return res.status(500).json({
      status: 'error',
      message: error.message || 'Internal Server Error'
    });
  }
};

// @desc    Cancel an event registration
// @route   DELETE /api/attendees/:id
// @access  Private
const cancelRegistration = async (req, res) => {
  try {
    const registration = await AttendeeRegistration.findById(req.params.id);
    if (!registration) {
      return res.status(404).json({ status: 'fail', message: 'Registration not found' });
    }

    const isOwner = req.user?.email && registration.email === req.user.email.toLowerCase();
    const isAdmin = req.user?.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ status: 'fail', message: 'Not authorized to cancel this registration' });
    }

    await registration.deleteOne();
    await Event.findByIdAndUpdate(registration.event, { $inc: { registeredCount: -1 } });

    return res.status(200).json({ status: 'success', message: 'Registration cancelled successfully' });
  } catch (error) {
    return res.status(500).json({ status: 'error', message: error.message });
  }
};

module.exports = {
  registerAttendee,
  getRegistrationsForEvent,
  getMyRegistrations,
  cancelRegistration,
  registerForEvent: registerAttendee,
  getEventAttendees: getRegistrationsForEvent
};
