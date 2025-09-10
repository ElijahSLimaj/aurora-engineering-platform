const invoiceService = require('./invoiceService');
const payoutService = require('./payoutService');
const Invoice = require('../models/Invoice');
const Payout = require('../models/Payout');
const Client = require('../models/Client');
const Engineer = require('../models/Engineer');

class FinancialService {
  async getFinancialOverview() {
    try {
      console.log('Generating financial overview');
      
      // Get invoice and payout statistics
      const [invoiceStats, payoutStats] = await Promise.all([
        invoiceService.getInvoiceStats(),
        payoutService.getPayoutStats()
      ]);

      // Calculate totals and profit
      const totalRevenue = invoiceStats.paidAmount;
      const totalPayouts = payoutStats.completedAmount;
      const profit = totalRevenue - totalPayouts;

      // Get recent invoices and payouts
      const [recentInvoices, recentPayouts] = await Promise.all([
        Invoice.find()
          .populate('clientId', 'companyName')
          .sort({ createdAt: -1 })
          .limit(10),
        Payout.find()
          .populate('engineerId', 'displayName auroraId')
          .sort({ createdAt: -1 })
          .limit(10)
      ]);

      // Format invoices for frontend
      const invoices = recentInvoices.map(invoice => ({
        id: invoice._id,
        clientName: invoice.clientId?.companyName || 'Unknown Client',
        amount: invoice.amount,
        status: invoice.status,
        dueDate: invoice.dueDate
      }));

      // Format payouts for frontend
      const payouts = recentPayouts.map(payout => ({
        id: payout._id,
        engineerName: payout.engineerId?.displayName || payout.engineerId?.auroraId || 'Unknown Engineer',
        amount: payout.amount,
        status: payout.status,
        payDate: payout.payDate
      }));

      const overview = {
        totalRevenue,
        totalPayouts,
        profit,
        invoiceStats,
        payoutStats,
        invoices,
        payouts
      };

      console.log('Financial overview generated successfully');
      return overview;
    } catch (error) {
      console.error('Error generating financial overview:', error);
      throw error;
    }
  }

  async getMonthlyFinancialSummary(year = new Date().getFullYear()) {
    try {
      console.log('Generating monthly financial summary for year:', year);
      
      const startDate = new Date(year, 0, 1);
      const endDate = new Date(year + 1, 0, 1);

      // Get monthly invoice data
      const monthlyInvoices = await Invoice.aggregate([
        {
          $match: {
            issueDate: { $gte: startDate, $lt: endDate },
            status: 'paid'
          }
        },
        {
          $group: {
            _id: { $month: '$issueDate' },
            totalAmount: { $sum: '$amount' },
            count: { $sum: 1 }
          }
        },
        {
          $sort: { '_id': 1 }
        }
      ]);

      // Get monthly payout data
      const monthlyPayouts = await Payout.aggregate([
        {
          $match: {
            processedDate: { $gte: startDate, $lt: endDate },
            status: 'completed'
          }
        },
        {
          $group: {
            _id: { $month: '$processedDate' },
            totalAmount: { $sum: '$amount' },
            count: { $sum: 1 }
          }
        },
        {
          $sort: { '_id': 1 }
        }
      ]);

      // Create monthly summary array
      const monthlySummary = [];
      for (let month = 1; month <= 12; month++) {
        const invoiceData = monthlyInvoices.find(item => item._id === month) || { totalAmount: 0, count: 0 };
        const payoutData = monthlyPayouts.find(item => item._id === month) || { totalAmount: 0, count: 0 };
        
        monthlySummary.push({
          month,
          revenue: invoiceData.totalAmount,
          payouts: payoutData.totalAmount,
          profit: invoiceData.totalAmount - payoutData.totalAmount,
          invoiceCount: invoiceData.count,
          payoutCount: payoutData.count
        });
      }

      console.log('Monthly financial summary generated successfully');
      return monthlySummary;
    } catch (error) {
      console.error('Error generating monthly financial summary:', error);
      throw error;
    }
  }

  async getClientFinancialSummary(clientId) {
    try {
      console.log('Generating financial summary for client:', clientId);
      
      // Get client invoices
      const invoices = await Invoice.find({ clientId })
        .populate('contractId', 'projectName')
        .sort({ issueDate: -1 });

      // Calculate totals
      const totalInvoiced = invoices.reduce((sum, invoice) => sum + invoice.amount, 0);
      const totalPaid = invoices
        .filter(invoice => invoice.status === 'paid')
        .reduce((sum, invoice) => sum + invoice.amount, 0);
      const totalPending = invoices
        .filter(invoice => invoice.status === 'pending')
        .reduce((sum, invoice) => sum + invoice.amount, 0);
      const totalOverdue = invoices
        .filter(invoice => invoice.status === 'overdue')
        .reduce((sum, invoice) => sum + invoice.amount, 0);

      const summary = {
        clientId,
        totalInvoiced,
        totalPaid,
        totalPending,
        totalOverdue,
        invoiceCount: invoices.length,
        invoices: invoices.map(invoice => ({
          id: invoice._id,
          invoiceNumber: invoice.invoiceNumber,
          amount: invoice.amount,
          status: invoice.status,
          issueDate: invoice.issueDate,
          dueDate: invoice.dueDate,
          projectName: invoice.contractId?.projectName || 'Unknown Project'
        }))
      };

      console.log('Client financial summary generated successfully');
      return summary;
    } catch (error) {
      console.error('Error generating client financial summary:', error);
      throw error;
    }
  }

  async getEngineerFinancialSummary(engineerId) {
    try {
      console.log('Generating financial summary for engineer:', engineerId);
      
      // Get engineer payouts
      const payouts = await Payout.find({ engineerId })
        .populate('invoiceId', 'invoiceNumber amount')
        .sort({ payDate: -1 });

      // Calculate totals
      const totalEarnings = payouts
        .filter(payout => payout.status === 'completed')
        .reduce((sum, payout) => sum + payout.amount, 0);
      const pendingPayouts = payouts
        .filter(payout => payout.status === 'pending')
        .reduce((sum, payout) => sum + payout.amount, 0);

      const summary = {
        engineerId,
        totalEarnings,
        pendingPayouts,
        payoutCount: payouts.length,
        payouts: payouts.map(payout => ({
          id: payout._id,
          payoutNumber: payout.payoutNumber,
          amount: payout.amount,
          status: payout.status,
          payDate: payout.payDate,
          processedDate: payout.processedDate,
          invoiceNumber: payout.invoiceId?.invoiceNumber || 'Unknown Invoice'
        }))
      };

      console.log('Engineer financial summary generated successfully');
      return summary;
    } catch (error) {
      console.error('Error generating engineer financial summary:', error);
      throw error;
    }
  }
}

module.exports = new FinancialService();