const express = require("express");
const User = require("../models/User");
const Event = require("../models/Event");
const Registration = require("../models/Registration");
const { protect, authorize } = require("../middleware/auth");
const router = express.Router();

// @route   POST /api/checkin
// @desc    Unified check-in endpoint (handles both building and session)
// @access  Private (Admin, Registration Team, Event Team)
router.post("/", protect, async (req, res) => {
  try {
    const { qrCode, checkInType } = req.body;

    if (!qrCode) {
      return res.status(400).json({
        success: false,
        message: "QR code is required",
      });
    }

    if (!checkInType || !["building", "session"].includes(checkInType)) {
      return res.status(400).json({
        success: false,
        message: "Valid checkInType required (building or session)",
      });
    }

    // Find registration by QR code
    const registration = await Registration.findOne({ qrCode })
      .populate("user", "name email picture checkedIn")
      .populate("event", "title date venue");

    if (!registration) {
      return res.status(404).json({
        success: false,
        message: "Invalid QR code - Registration not found",
      });
    }

    const user = await User.findById(registration.user._id);

    if (checkInType === "building") {
      // Building check-in
      if (user.checkedIn) {
        return res.json({
          success: true,
          alreadyCheckedIn: true,
          message: `${
            user.name
          } already checked in to building at ${user.checkInTime?.toLocaleString()}`,
          data: {
            user: { name: user.name, email: user.email },
            event: registration.event,
            timestamp: user.checkInTime,
          },
        });
      }

      user.checkedIn = true;
      user.checkInTime = new Date();
      await user.save();

      return res.json({
        success: true,
        message: `${user.name} successfully checked in to building`,
        data: {
          user: { name: user.name, email: user.email },
          event: registration.event,
          timestamp: user.checkInTime,
        },
      });
    } else {
      // Session check-in
      if (registration.attended) {
        return res.json({
          success: true,
          alreadyCheckedIn: true,
          message: `${
            user.name
          } already attended this session at ${registration.attendanceTime?.toLocaleString()}`,
          data: {
            user: { name: user.name, email: user.email },
            event: registration.event,
            timestamp: registration.attendanceTime,
          },
        });
      }

      registration.attended = true;
      registration.attendanceTime = new Date();
      registration.registrationStatus = "attended";
      await registration.save();

      return res.json({
        success: true,
        message: `${user.name} successfully checked in to session: ${registration.event.title}`,
        data: {
          user: { name: user.name, email: user.email },
          event: registration.event,
          timestamp: registration.attendanceTime,
        },
      });
    }
  } catch (error) {
    console.error("Check-in error:", error);
    res.status(500).json({
      success: false,
      message: "Error processing check-in",
      error: error.message,
    });
  }
});

// @route   POST /api/checkin/building
// @desc    Check-in user at building entrance (Registration Team)
// @access  Private (Registration Team only)
router.post(
  "/building",
  protect,
  authorize("registration-team", "admin"),
  async (req, res) => {
    try {
      const { qrCode } = req.body;

      if (!qrCode) {
        return res.status(400).json({
          success: false,
          message: "QR code is required",
        });
      }

      // Find registration by QR code
      const registration = await Registration.findOne({ qrCode })
        .populate("user", "name email picture checkedIn")
        .populate("event", "title date venue");

      if (!registration) {
        return res.status(404).json({
          success: false,
          message: "Invalid QR code - Registration not found",
        });
      }

      // Get the user
      const user = await User.findById(registration.user._id);

      // Check if already checked in to building
      if (user.checkedIn) {
        return res.json({
          success: true,
          alreadyCheckedIn: true,
          message: "User already checked in to building",
          data: {
            user: {
              name: user.name,
              email: user.email,
              checkedIn: user.checkedIn,
              checkInTime: user.checkInTime,
            },
            event: registration.event,
          },
        });
      }

      // Mark user as checked in to building
      user.checkedIn = true;
      user.checkInTime = new Date();
      await user.save();

      res.json({
        success: true,
        message: "User successfully checked in to building",
        data: {
          user: {
            name: user.name,
            email: user.email,
            checkedIn: user.checkedIn,
            checkInTime: user.checkInTime,
          },
          event: registration.event,
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error during building check-in",
        error: error.message,
      });
    }
  }
);

// @route   POST /api/checkin/session
// @desc    Check-in user at specific session (Event Team)
// @access  Private (Event Team only)
router.post(
  "/session",
  protect,
  authorize("event-team", "admin"),
  async (req, res) => {
    try {
      const { qrCode } = req.body;

      if (!qrCode) {
        return res.status(400).json({
          success: false,
          message: "QR code is required",
        });
      }

      // Find registration by QR code
      const registration = await Registration.findOne({ qrCode })
        .populate("user", "name email picture checkedIn")
        .populate("event", "title date venue startTime endTime");

      if (!registration) {
        return res.status(404).json({
          success: false,
          message: "Invalid QR code - Registration not found",
        });
      }

      // Check if user is checked in to building first
      if (!registration.user.checkedIn) {
        return res.status(400).json({
          success: false,
          message: "User must check in at building entrance first",
          data: {
            user: registration.user,
            event: registration.event,
          },
        });
      }

      // Check if already attended this session
      if (registration.attended) {
        return res.json({
          success: true,
          alreadyAttended: true,
          message: "User already attended this session",
          data: {
            user: registration.user,
            event: registration.event,
            attendanceTime: registration.attendanceTime,
          },
        });
      }

      // Mark attendance for this specific session
      registration.attended = true;
      registration.attendanceTime = new Date();
      registration.registrationStatus = "attended";
      await registration.save();

      res.json({
        success: true,
        message: "User successfully checked in to session",
        data: {
          user: registration.user,
          event: registration.event,
          attendanceTime: registration.attendanceTime,
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error during session check-in",
        error: error.message,
      });
    }
  }
);

// @route   GET /api/checkin/building-status
// @desc    Get all users' building check-in status
// @access  Private (Admin, Registration Team)
router.get(
  "/building-status",
  protect,
  authorize("registration-team", "admin"),
  async (req, res) => {
    try {
      const users = await User.find()
        .select('name email checkedIn checkInTime role')
        .sort({ checkInTime: -1 });

      res.json({
        success: true,
        count: users.length,
        data: users
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error fetching building status",
        error: error.message,
      });
    }
  }
);

// @route   GET /api/checkin/event/:eventId/attendance
// @desc    Get attendance for a specific event
// @access  Private (Admin, Event Team)
router.get(
  "/event/:eventId/attendance",
  protect,
  authorize("event-team", "admin"),
  async (req, res) => {
    try {
      const registrations = await Registration.find({ 
        event: req.params.eventId 
      })
        .populate('user', 'name email picture')
        .populate('event', 'title date venue')
        .sort({ attendanceTime: -1 });

      res.json({
        success: true,
        count: registrations.length,
        data: registrations
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error fetching event attendance",
        error: error.message,
      });
    }
  }
);

// @route   GET /api/checkin/verify/:qrCode
// @desc    Verify QR code without checking in (preview)
// @access  Private (Team members)
router.get(
  "/verify/:qrCode",
  protect,
  authorize("registration-team", "event-team", "admin"),
  async (req, res) => {
    try {
      const { qrCode } = req.params;

      const registration = await Registration.findOne({ qrCode })
        .populate("user", "name email picture checkedIn checkInTime")
        .populate("event", "title date venue startTime endTime");

      if (!registration) {
        return res.status(404).json({
          success: false,
          message: "Invalid QR code",
        });
      }

      res.json({
        success: true,
        data: {
          user: registration.user,
          event: registration.event,
          registration: {
            attended: registration.attended,
            attendanceTime: registration.attendanceTime,
            registrationStatus: registration.registrationStatus,
            registeredAt: registration.createdAt,
          },
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error verifying QR code",
        error: error.message,
      });
    }
  }
);

// @route   GET /api/checkin/stats/building
// @desc    Get building check-in statistics
// @access  Private (Admin only)
router.get("/stats/building", protect, authorize("admin"), async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const checkedInUsers = await User.countDocuments({ checkedIn: true });

    res.json({
      success: true,
      data: {
        totalUsers,
        checkedInUsers,
        notCheckedIn: totalUsers - checkedInUsers,
        checkInRate:
          totalUsers > 0
            ? ((checkedInUsers / totalUsers) * 100).toFixed(2) + "%"
            : "0%",
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching building stats",
      error: error.message,
    });
  }
});

// @route   GET /api/checkin/stats/event/:eventId
// @desc    Get session attendance statistics for specific event
// @access  Private (Admin only)
router.get(
  "/stats/event/:eventId",
  protect,
  authorize("admin"),
  async (req, res) => {
    try {
      const { eventId } = req.params;

      const totalRegistrations = await Registration.countDocuments({
        event: eventId,
        registrationStatus: { $ne: "cancelled" },
      });

      const attended = await Registration.countDocuments({
        event: eventId,
        attended: true,
      });

      res.json({
        success: true,
        data: {
          totalRegistrations,
          attended,
          notAttended: totalRegistrations - attended,
          attendanceRate:
            totalRegistrations > 0
              ? ((attended / totalRegistrations) * 100).toFixed(2) + "%"
              : "0%",
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error fetching event stats",
        error: error.message,
      });
    }
  }
);

module.exports = router;
