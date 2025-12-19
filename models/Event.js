const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  startTime: {
    type: String,
    required: true
  },
  endTime: {
    type: String,
    required: true
  },
  venue: {
    type: String,
    required: true
  },
  capacity: {
    type: Number,
    required: true
  },
  currentRegistrations: {
    type: Number,
    default: 0
  },
  speakers: [{
    name: String,
    bio: String,
    photo: String
  }],
  eventType: {
    type: String,
    enum: ['workshop', 'talk', 'panel', 'networking'],
    default: 'talk'
  },
  status: {
    type: String,
    enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
    default: 'upcoming'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Index for faster queries
eventSchema.index({ date: 1, status: 1 });

module.exports = mongoose.model('Event', eventSchema);
