const express = require('express');
const User = require('../models/User');
const Registration = require('../models/Registration');
const { protect, authorize } = require('../middleware/auth');
const router = express.Router();

// @route   GET /api/users/me
// @desc    Get current user with registrations
// @access  Private
router.get('/me', protect, async (req, res) => {
  try {
    const registrations = await Registration.find({ 
      user: req.user._id,
      registrationStatus: { $ne: 'cancelled' }
    })
      .populate('event', 'title date startTime venue')
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      data: {
        user: {
          id: req.user._id,
          name: req.user.name,
          email: req.user.email,
          picture: req.user.picture,
          checkedIn: req.user.checkedIn,
          checkInTime: req.user.checkInTime,
          role: req.user.role
        },
        registrations: registrations
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching user data',
      error: error.message
    });
  }
});

// @route   GET /api/users
// @desc    Get all users (admin only)
// @access  Private (Admin)
router.get('/', protect, authorize('admin'), async (req, res) => {
  try {
    const users = await User.find().select('-googleId').sort({ createdAt: -1 });
    
    res.json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching users',
      error: error.message
    });
  }
});

// @route   PUT /api/users/:id/role
// @desc    Update user role (admin only)
// @access  Private (Admin)
router.put('/:id/role', protect, authorize('admin'), async (req, res) => {
  try {
    const { role } = req.body;
    
    if (!['user', 'admin', 'registration-team', 'event-team'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role'
      });
    }
    
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select('-googleId');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating user role',
      error: error.message
    });
  }
});

module.exports = router;
