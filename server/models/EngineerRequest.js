const mongoose = require('mongoose');

const engineerRequestSchema = new mongoose.Schema({
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client',
    required: true
  },
  skills: [{
    type: String,
    required: true
  }],
  experienceLevel: {
    type: String,
    enum: ['mid', 'senior', 'lead'],
    required: true
  },
  hoursPerWeek: {
    type: Number,
    required: true,
    min: 10,
    max: 40
  },
  duration: {
    type: String,
    enum: ['1-3months', '3-6months', '6-12months', '12months+'],
    required: true
  },
  budget: {
    min: {
      type: Number,
      required: true,
      min: 50
    },
    max: {
      type: Number,
      required: true,
      max: 200
    }
  },
  description: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'in_review', 'matched', 'completed', 'cancelled'],
    default: 'pending'
  },
  matchedEngineers: [{
    engineerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Engineer'
    },
    proposedRate: Number,
    status: {
      type: String,
      enum: ['proposed', 'accepted', 'rejected'],
      default: 'proposed'
    }
  }],
  selectedEngineerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Engineer'
  }
}, {
  timestamps: true,
  versionKey: false
});

const EngineerRequest = mongoose.model('EngineerRequest', engineerRequestSchema);

module.exports = EngineerRequest;