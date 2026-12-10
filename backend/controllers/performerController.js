const PerformerApplication = require('../models/PerformerApplication');
const Event = require('../models/Event');
const Notification = require('../models/Notification');
const sendEmail = require('../utils/emailService');

// @desc    Apply for a performance slot in an event
// @route   POST /api/performers or POST /api/performers/apply
// @access  Private (Student/User)
const applyForPerformance = async (req, res, next) => {
  try {
    const {
      eventId,
      performanceTitle,
      performanceCategory,
      performanceType,
      isGroup,
      groupMembers,
      durationMinutes,
      technicalRequirements,
      course
    } = req.body;

    const targetEventId = eventId || req.body.event;

    // Check if event exists
    const event = await Event.findById(targetEventId);
    if (!event) {
      return res.status(404).json({
        status: 'fail',
        message: 'Event not found'
      });
    }

    // Ensure event accepts performance applications (cultural events)
    if (event.type !== 'cultural') {
      return res.status(400).json({
        status: 'fail',
        message: 'Performer applications are only accepted for Cultural events'
      });
    }

    const userId = req.user ? (req.user.id || req.user._id) : req.body.applicant;
    const userName = req.user ? req.user.name : (req.body.applicantName || 'Student');
    const userEmail = req.user ? req.user.email : (req.body.applicantEmail || 'student@campus.edu');

    // Check if user already submitted an application for this event
    if (userId) {
      const existingApp = await PerformerApplication.findOne({
        event: targetEventId,
        applicant: userId
      });

      if (existingApp) {
        return res.status(400).json({
          status: 'fail',
          message: 'You have already submitted a performer application for this event'
        });
      }
    }

    const category = performanceCategory || performanceType || 'Solo Music';
    const title = performanceTitle || category;

    const application = await PerformerApplication.create({
      event: targetEventId,
      applicant: userId,
      applicantName: userName,
      applicantEmail: userEmail,
      course: course || (req.user ? req.user.course : ''),
      performanceTitle: title,
      performanceCategory: category,
      performanceType: performanceType || category,
      isGroup: Boolean(isGroup) || category.toLowerCase().includes('group'),
      groupMembers: isGroup && Array.isArray(groupMembers) ? groupMembers : [],
      durationMinutes: Number(durationMinutes) || 15,
      technicalRequirements: technicalRequirements || ''
    });

    if (userId) {
      await Notification.create({
        recipient: userId,
        title: 'Performer Application Submitted',
        message: `Your performance application for "${event.title}" has been received and is under review.`,
        type: 'confirmation'
      });
    }

    return res.status(201).json({
      status: 'success',
      message: 'Performer application submitted successfully',
      data: application
    });
  } catch (error) {
    console.error('Apply Performer Error:', error);
    return res.status(500).json({
      status: 'error',
      message: error.message || 'Internal Server Error'
    });
  }
};

// @desc    Get logged-in performer's applications
// @route   GET /api/performers/my-applications
// @access  Private
const getMyApplications = async (req, res, next) => {
  try {
    const userId = req.user ? (req.user.id || req.user._id) : null;
    if (!userId) {
      return res.status(401).json({ status: 'fail', message: 'Not authorized' });
    }

    const applications = await PerformerApplication.find({ applicant: userId })
      .populate('event')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      status: 'success',
      results: applications.length,
      data: applications
    });
  } catch (error) {
    return res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc    Get all performer applications (Admin)
// @route   GET /api/performers
// @access  Private/Admin
const getAllApplications = async (req, res, next) => {
  try {
    const applications = await PerformerApplication.find()
      .populate('event')
      .populate('applicant', 'name email course')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      status: 'success',
      results: applications.length,
      data: applications
    });
  } catch (error) {
    return res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc    Get all performer applications for a specific event
// @route   GET /api/performers/event/:eventId
// @access  Private/Admin
const getEventApplications = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const { status } = req.query;

    let query = { event: eventId };
    if (status) {
      query.status = status;
    }

    const applications = await PerformerApplication.find(query)
      .populate('applicant', 'name email course')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      status: 'success',
      results: applications.length,
      data: applications
    });
  } catch (error) {
    return res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc    Update performer application status (Approve / Reject)
// @route   PATCH /api/performers/:id/status or PUT /api/performers/:id/status
// @access  Private/Admin
const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status, assignedSlotTime, assignedSlotNumber, rejectionReason } = req.body;

    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({
        status: 'fail',
        message: 'Invalid status value'
      });
    }

    const application = await PerformerApplication.findById(req.params.id).populate(
      'event',
      'title totalPerformanceWindowMinutes'
    );

    if (!application) {
      return res.status(404).json({
        status: 'fail',
        message: 'Performer application not found'
      });
    }

    if (status === 'approved') {
      // Time-slot tracker validation: check total allocated time vs event performance window
      const eventWindow = application.event?.totalPerformanceWindowMinutes || 0;
      const otherApproved = await PerformerApplication.find({
        event: application.event._id,
        status: 'approved',
        _id: { $ne: application._id }
      });
      const allocatedSoFar = otherApproved.reduce((sum, app) => sum + (app.durationMinutes || 0), 0);

      if (eventWindow > 0 && allocatedSoFar + application.durationMinutes > eventWindow) {
        return res.status(400).json({
          status: 'fail',
          message: `Cannot approve: exceeds event performance window (${allocatedSoFar}/${eventWindow} mins already allocated, act needs ${application.durationMinutes} mins)`
        });
      }

      application.status = 'approved';
      application.assignedSlotTime = assignedSlotTime || application.assignedSlotTime || '06:00 PM - 06:15 PM';
      application.assignedSlotNumber =
        assignedSlotNumber !== undefined && assignedSlotNumber !== ''
          ? Number(assignedSlotNumber)
          : otherApproved.length + 1;
      application.rejectionReason = '';
    } else if (status === 'rejected') {
      application.status = 'rejected';
      application.rejectionReason = rejectionReason || 'Performance criteria or slot limit not met';
      application.assignedSlotTime = '';
      application.assignedSlotNumber = null;
    } else {
      application.status = 'pending';
    }

    await application.save();

    const eventTitle = application.event ? application.event.title : 'the event';
    const actName = application.performanceTitle || application.performanceType;
    const notifMessage =
      status === 'approved'
        ? `Congratulations! "${actName}" for "${eventTitle}" is APPROVED (Slot #${application.assignedSlotNumber}: ${application.assignedSlotTime}).`
        : status === 'rejected'
        ? `Your performance application "${actName}" for "${eventTitle}" was not approved. Reason: ${application.rejectionReason}`
        : `Your performance application "${actName}" for "${eventTitle}" is back under review.`;

    if (application.applicant) {
      await Notification.create({
        recipient: application.applicant,
        title: `Performer Application ${status.toUpperCase()}`,
        message: notifMessage,
        type: status === 'approved' ? 'approval' : status === 'rejected' ? 'rejection' : 'general'
      });
    }

    // Send email notification for approval or rejection
    if (application.applicantEmail && (status === 'approved' || status === 'rejected')) {
      const subject =
        status === 'approved'
          ? `Performer Slot Approved - ${eventTitle}`
          : `Performer Application Update - ${eventTitle}`;
      const html =
        status === 'approved'
          ? `<p>Hi <strong>${application.applicantName}</strong>,</p><p>Your act <strong>${actName}</strong> for <strong>${eventTitle}</strong> has been <strong>APPROVED</strong>!</p><p><strong>Assigned Slot:</strong> Slot #${application.assignedSlotNumber} (${application.assignedSlotTime})</p>`
          : `<p>Hi <strong>${application.applicantName}</strong>,</p><p>Thank you for applying with <strong>${actName}</strong> for <strong>${eventTitle}</strong>.</p><p>Unfortunately, your application was not approved. <strong>Reason:</strong> ${application.rejectionReason}</p>`;

      sendEmail({
        email: application.applicantEmail,
        subject,
        message: notifMessage,
        html
      });
    }

    return res.status(200).json({
      status: 'success',
      message: `Performer application updated to ${status}`,
      data: application
    });
  } catch (error) {
    return res.status(500).json({ status: 'error', message: error.message });
  }
};

module.exports = {
  applyForPerformance,
  getMyApplications,
  getAllApplications,
  getEventApplications,
  updateApplicationStatus
};
