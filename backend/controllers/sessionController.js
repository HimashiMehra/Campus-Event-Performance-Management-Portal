const Session = require('../models/Session');
const Event = require('../models/Event');

// @desc    Add a technical session / keynote to an event
// @route   POST /api/sessions
// @access  Private/Admin
const addSession = async (req, res, next) => {
  try {
    const {
      eventId,
      title,
      sessionType,
      startTime,
      endTime,
      location,
      speakerName,
      speakerOrPerformerName,
      speakerDesignation,
      speakerOrganization,
      speakerBio,
      description,
      track,
      level,
      seatCapacity
    } = req.body;

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({
        status: 'fail',
        message: 'Event not found'
      });
    }

    const resolvedSpeaker = speakerName || speakerOrPerformerName || 'TBA';
    const resolvedDescription = description || speakerBio || '';

    const session = await Session.create({
      event: eventId,
      title,
      sessionType: sessionType || 'Technical Session',
      startTime: startTime || 'TBA',
      endTime: endTime || 'TBA',
      location: location || '',
      speakerName: resolvedSpeaker,
      speakerDesignation: speakerDesignation || '',
      speakerOrganization: speakerOrganization || '',
      speakerBio: speakerBio || resolvedDescription,
      description: resolvedDescription,
      track: track || 'General',
      level: level || 'intermediate',
      seatCapacity: seatCapacity || 50
    });

    res.status(201).json({
      status: 'success',
      message: 'Session created successfully',
      data: session
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all sessions for a specific event
// @route   GET /api/sessions/event/:eventId
// @access  Public
const getEventSessions = async (req, res, next) => {
  try {
    const eventId = req.params.eventId || req.query.event || req.query.eventId;
    const filter = eventId ? { event: eventId } : {};

    const sessions = await Session.find(filter).sort({ startTime: 1 });

    res.status(200).json({
      status: 'success',
      results: sessions.length,
      data: sessions
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update session details
// @route   PUT /api/sessions/:id
// @access  Private/Admin
const updateSession = async (req, res, next) => {
  try {
    const session = await Session.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!session) {
      return res.status(404).json({
        status: 'fail',
        message: 'Session not found'
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'Session updated successfully',
      data: session
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete session
// @route   DELETE /api/sessions/:id
// @access  Private/Admin
const deleteSession = async (req, res, next) => {
  try {
    const session = await Session.findByIdAndDelete(req.params.id);

    if (!session) {
      return res.status(404).json({
        status: 'fail',
        message: 'Session not found'
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'Session deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addSession,
  getEventSessions,
  updateSession,
  deleteSession
};
