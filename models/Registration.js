const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  event: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true
  },
  qrCode: {
    type: String,
    required: true,
    unique: true
    // This is the unique identifier encoded in the QR code
  },
  qrCodeImage: {
    type: String
    // Base64 encoded QR code image
  },
  attended: {
    type: Boolean,
    default: false
    // This tracks if user attended the specific session (scanned by Event Team)
  },
  attendanceTime: {
    type: Date
  },
  registrationStatus: {
    type: String,
    enum: ['registered', 'attended', 'cancelled'],
    default: 'registered'
  }
}, {
  timestamps: true
});

// Compound index to ensure a user can only register once per event
registrationSchema.index({ user: 1, event: 1 }, { unique: true });

// QR code is already unique in the schema definition, no need to index again

module.exports = mongoose.model('Registration', registrationSchema);
