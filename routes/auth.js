const express = require("express");
const passport = require("passport");
const { generateToken } = require("../middleware/auth");
const router = express.Router();

// @route   GET /auth/google
// @desc    Initiate Google OAuth login
// @access  Public
router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
    session: false,
  })
);

// @route   GET /auth/google/callback
// @desc    Google OAuth callback
// @access  Public
router.get(
  "/google/callback",
  passport.authenticate("google", {
    failureRedirect: "/auth/failure",
    session: false,
  }),
  (req, res) => {
    // Generate JWT token
    const token = generateToken(req.user._id);

    // Redirect to frontend auth success page with token
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";
    res.redirect(`${frontendUrl}/auth/success?token=${token}`);
  }
);

// @route   GET /auth/success
// @desc    Success route (returns user data and token)
// @access  Public
router.get("/success", (req, res) => {
  res.json({
    success: true,
    message: "Authentication successful",
    instructions: "Token should be passed from frontend URL parameter",
  });
});

// @route   GET /auth/failure
// @desc    Failure route
// @access  Public
router.get("/failure", (req, res) => {
  res.status(401).json({
    success: false,
    message: "Authentication failed",
  });
});

module.exports = router;
