const mongoose = require('mongoose');

const payoutSchema = new mongoose.Schema({
  payoutNumber: {
    type: String,
    required: true,
    unique: true
  },
  engineerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Engineer',
    required: true
  },
  invoiceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Invoice',
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'cancelled'],
    default: 'pending'
  },
  payDate: {
    type: Date,
    required: true
  },
  processedDate: {
    type: Date
  },
  paymentMethod: {
    type: String,
    enum: ['stripe', 'bank_transfer', 'paypal'],
    default: 'stripe'
  },
  stripePaymentId: {
    type: String
  },
  notes: {
    type: String
  },
  failureReason: {
    type: String
  }
}, {
  timestamps: true
});

// Generate payout number before saving
payoutSchema.pre('save', async function(next) {
  if (!this.payoutNumber) {
    const count = await mongoose.model('Payout').countDocuments();
    this.payoutNumber = `PAY-${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

// Index for better query performance
payoutSchema.index({ engineerId: 1, status: 1 });
payoutSchema.index({ invoiceId: 1 });
payoutSchema.index({ payDate: 1 });
payoutSchema.index({ payoutNumber: 1 });

module.exports = mongoose.model('Payout', payoutSchema);