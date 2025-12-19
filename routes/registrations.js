const express = require('express');
const QRCode = require('qrcode');
const crypto = require('crypto');
const Registration = require('../models/Registration');
const Event = require('../models/Event');
const { protect } = require('../middleware/auth');
const router = express.Router();

// @route   POST /api/registrations
// @desc    Register for an event (generates QR code)
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { eventId } = req.body;
    
    // Check if event exists
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }
    
    // Check if event is full
    if (event.currentRegistrations >= event.capacity) {
      return res.status(400).json({
        success: false,
        message: 'Event is full'
      });
    }
    
    // Check if user already registered
    const existingRegistration = await Registration.findOne({
      user: req.user._id,
      event: eventId
    });
    
    if (existingRegistration) {
      return res.status(400).json({
        success: false,
        message: 'Already registered for this event'
      });
    }
    
    // Generate unique QR code data
    const qrCodeData = crypto.randomBytes(16).toString('hex');
    
    // Generate QR code image
    const qrCodeImage = await QRCode.toDataURL(qrCodeData, {
      width: 400,
      margin: 2
    });
    
    // Create registration
    const registration = await Registration.create({
      user: req.user._id,
      event: eventId,
      qrCode: qrCodeData,
      qrCodeImage: qrCodeImage
    });
    
    // Update event registration count
    event.currentRegistrations += 1;
    await event.save();
    
    // Populate user and event data
    await registration.populate('user', 'name email picture');
    await registration.populate('event', 'title date startTime venue');
    
    res.status(201).json({
      success: true,
      data: registration
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Error creating registration',
      error: error.message
    });
  }
});

// @route   GET /api/registrations/my-registrations
// @desc    Get current user's registrations
// @access  Private
router.get('/my-registrations', protect, async (req, res) => {
  try {
    const registrations = await Registration.find({ user: req.user._id })
      .populate('event', 'title description date startTime endTime venue eventType')
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      count: registrations.length,
      data: registrations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching registrations',
      error: error.message
    });
  }
});

// @route   GET /api/registrations/:id
// @desc    Get single registration with QR code
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const registration = await Registration.findOne({
      _id: req.params.id,
      user: req.user._id
    })
      .populate('user', 'name email picture')
      .populate('event', 'title date startTime endTime venue');
    
    if (!registration) {
      return res.status(404).json({
        success: false,
        message: 'Registration not found'
      });
    }
    
    res.json({
      success: true,
      data: registration
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching registration',
      error: error.message
    });
  }
});

// @route   GET /api/registrations/event/:eventId
// @desc    Get all registrations for a specific event (Admin/Event Team)
// @access  Private (Admin, Event Team)
router.get('/event/:eventId', protect, async (req, res) => {
  try {
    const registrations = await Registration.find({ 
      event: req.params.eventId 
    })
      .populate('user', 'name email picture')
      .populate('event', 'title date startTime endTime venue')
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      count: registrations.length,
      data: registrations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching event registrations',
      error: error.message
    });
  }
});

// @route   DELETE /api/registrations/:id
// @desc    Cancel registration
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const registration = await Registration.findOne({
      _id: req.params.id,
      user: req.user._id
    });
    
    if (!registration) {
      return res.status(404).json({
        success: false,
        message: 'Registration not found'
      });
    }
    
    // Update event registration count
    const event = await Event.findById(registration.event);
    if (event) {
      event.currentRegistrations -= 1;
      await event.save();
    }
    
    // Update status instead of deleting
    registration.registrationStatus = 'cancelled';
    await registration.save();
    
    res.json({
      success: true,
      message: 'Registration cancelled successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error cancelling registration',
      error: error.message
    });
  }
});

module.exports = router;
