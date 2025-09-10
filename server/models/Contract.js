const mongoose = require('mongoose');

const contractSchema = new mongoose.Schema({
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client',
    required: true
  },
  engineerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Engineer',
    required: true
  },
  projectName: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  hourlyRate: {
    type: Number,
    required: true,
    min: 0
  },
  hoursPerWeek: {
    type: Number,
    required: true,
    min: 1,
    max: 40
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date
  },
  status: {
    type: String,
    enum: ['active', 'paused', 'completed', 'cancelled'],
    default: 'active'
  },
  totalHoursWorked: {
    type: Number,
    default: 0
  },
  totalAmountPaid: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true,
  versionKey: false
});

const Contract = mongoose.model('Contract', contractSchema);

module.exports = Contract;