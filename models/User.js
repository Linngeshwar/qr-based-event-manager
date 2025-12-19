const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  googleId: {
    type: String,
    required: true,
    unique: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  name: {
    type: String,
    required: true
  },
  picture: {
    type: String
  },
  checkedIn: {
    type: Boolean,
    default: false,
    // This tracks if user has arrived at the building (scanned by Registration Team)
  },
  checkInTime: {
    type: Date
  },
  role: {
    type: String,
    enum: ['user', 'admin', 'registration-team', 'event-team'],
    default: 'user'
  },
  lastLogin: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes are already defined with unique: true above, no need to add them again

module.exports = mongoose.model('User', userSchema);
