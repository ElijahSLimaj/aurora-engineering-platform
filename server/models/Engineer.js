const mongoose = require('mongoose');

const engineerSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  auroraId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  displayName: {
    type: String,
    required: true
  },
  skills: [{
    type: String,
    required: true
  }],
  experience: {
    type: Number,
    required: true,
    min: 0
  },
  hourlyRate: {
    type: Number,
    required: true,
    min: 0
  },
  availability: {
    type: String,
    enum: ['available', 'busy', 'unavailable'],
    default: 'available'
  },
  bio: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['pending', 'active', 'inactive', 'rejected'],
    default: 'pending'
  },
  activeContracts: {
    type: Number,
    default: 0
  },
  joinDate: {
    type: Date,
    default: Date.now
  },
  rejectionReason: {
    type: String,
    default: ''
  }
}, {
  timestamps: true,
  versionKey: false
});

// Generate Aurora ID before saving
engineerSchema.pre('save', async function(next) {
  if (this.isNew && !this.auroraId) {
    const count = await mongoose.model('Engineer').countDocuments();
    this.auroraId = `A-${(count + 101).toString()}`;
  }
  next();
});

const Engineer = mongoose.model('Engineer', engineerSchema);

module.exports = Engineer;