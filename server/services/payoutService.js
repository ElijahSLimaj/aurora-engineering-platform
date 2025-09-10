const Payout = require('../models/Payout');
const Invoice = require('../models/Invoice');
const Engineer = require('../models/Engineer');
const invoiceService = require('./invoiceService');

class PayoutService {
  async createPayout(payoutData) {
    try {
      console.log('Creating new payout:', payoutData);
      
      // Validate invoice exists and is paid
      const invoice = await Invoice.findById(payoutData.invoiceId);
      if (!invoice) {
        throw new Error('Invoice not found');
      }

      if (invoice.status !== 'paid') {
        throw new Error('Cannot create payout for unpaid invoice');
      }

      // Validate engineer exists
      const engineer = await Engineer.findById(payoutData.engineerId);
      if (!engineer) {
        throw new Error('Engineer not found');
      }

      // Check if payout already exists for this invoice
      const existingPayout = await Payout.findOne({ invoiceId: payoutData.invoiceId });
      if (existingPayout) {
        throw new Error('Payout already exists for this invoice');
      }

      // Calculate payout amount (67% of invoice amount)
      const payoutAmount = payoutData.amount || (invoice.amount * 0.67);

      const payout = new Payout({
        ...payoutData,
        amount: payoutAmount
      });

      await payout.save();
      
      console.log('Payout created successfully:', payout.payoutNumber);
      return payout;
    } catch (error) {
      console.error('Error creating payout:', error);
      throw error;
    }
  }

  async getPayouts(filters = {}) {
    try {
      console.log('Fetching payouts with filters:', filters);
      
      const query = {};
      
      if (filters.engineerId) {
        query.engineerId = filters.engineerId;
      }
      
      if (filters.invoiceId) {
        query.invoiceId = filters.invoiceId;
      }
      
      if (filters.status) {
        query.status = filters.status;
      }

      if (filters.startDate && filters.endDate) {
        query.payDate = {
          $gte: new Date(filters.startDate),
          $lte: new Date(filters.endDate)
        };
      }

      const payouts = await Payout.find(query)
        .populate('engineerId', 'displayName auroraId')
        .populate('invoiceId', 'invoiceNumber amount')
        .sort({ payDate: -1 });
      
      console.log(`Found ${payouts.length} payouts`);
      return payouts;
    } catch (error) {
      console.error('Error fetching payouts:', error);
      throw error;
    }
  }

  async getPayoutById(payoutId) {
    try {
      console.log('Fetching payout by ID:', payoutId);
      
      const payout = await Payout.findById(payoutId)
        .populate('engineerId', 'displayName auroraId email')
        .populate('invoiceId', 'invoiceNumber amount clientId')
        .populate({
          path: 'invoiceId',
          populate: {
            path: 'clientId',
            select: 'companyName'
          }
        });
      
      if (!payout) {
        throw new Error('Payout not found');
      }
      
      console.log('Payout found:', payout.payoutNumber);
      return payout;
    } catch (error) {
      console.error('Error fetching payout:', error);
      throw error;
    }
  }

  async updatePayout(payoutId, updateData) {
    try {
      console.log('Updating payout:', payoutId, updateData);
      
      const payout = await Payout.findByIdAndUpdate(
        payoutId,
        updateData,
        { new: true, runValidators: true }
      );
      
      if (!payout) {
        throw new Error('Payout not found');
      }
      
      console.log('Payout updated successfully:', payout.payoutNumber);
      return payout;
    } catch (error) {
      console.error('Error updating payout:', error);
      throw error;
    }
  }

  async processPayout(payoutId) {
    try {
      console.log('Processing payout:', payoutId);
      
      const payout = await this.getPayoutById(payoutId);
      
      if (payout.status !== 'pending') {
        throw new Error('Payout is not in pending status');
      }

      // In a real implementation, this would integrate with Stripe or other payment processor
      // For now, we'll simulate the payment processing
      const processedPayout = await this.updatePayout(payoutId, {
        status: 'completed',
        processedDate: new Date(),
        stripePaymentId: `pi_${Date.now()}` // Simulated payment ID
      });

      console.log('Payout processed successfully:', processedPayout.payoutNumber);
      return processedPayout;
    } catch (error) {
      console.error('Error processing payout:', error);
      
      // Mark payout as failed
      await this.updatePayout(payoutId, {
        status: 'failed',
        failureReason: error.message
      });
      
      throw error;
    }
  }

  async getPayoutStats() {
    try {
      console.log('Calculating payout statistics');
      
      const stats = await Payout.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            totalAmount: { $sum: '$amount' }
          }
        }
      ]);

      const result = {
        total: 0,
        totalAmount: 0,
        pending: 0,
        pendingAmount: 0,
        completed: 0,
        completedAmount: 0,
        failed: 0,
        failedAmount: 0
      };

      stats.forEach(stat => {
        result.total += stat.count;
        result.totalAmount += stat.totalAmount;
        
        if (stat._id === 'pending') {
          result.pending = stat.count;
          result.pendingAmount = stat.totalAmount;
        } else if (stat._id === 'completed') {
          result.completed = stat.count;
          result.completedAmount = stat.totalAmount;
        } else if (stat._id === 'failed') {
          result.failed = stat.count;
          result.failedAmount = stat.totalAmount;
        }
      });

      console.log('Payout stats calculated:', result);
      return result;
    } catch (error) {
      console.error('Error calculating payout stats:', error);
      throw error;
    }
  }
}

module.exports = new PayoutService();