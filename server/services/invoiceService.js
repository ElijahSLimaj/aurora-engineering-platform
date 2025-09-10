const Invoice = require('../models/Invoice');
const Client = require('../models/Client');
const Contract = require('../models/Contract');
const TimeEntry = require('../models/TimeEntry');

class InvoiceService {
  async createInvoice(invoiceData) {
    try {
      console.log('Creating new invoice:', invoiceData);
      
      // Validate contract exists
      const contract = await Contract.findById(invoiceData.contractId);
      if (!contract) {
        throw new Error('Contract not found');
      }

      // Validate client exists
      const client = await Client.findById(invoiceData.clientId);
      if (!client) {
        throw new Error('Client not found');
      }

      // Calculate amount from time entries if not provided
      if (!invoiceData.amount && invoiceData.timeEntries && invoiceData.timeEntries.length > 0) {
        const timeEntries = await TimeEntry.find({ _id: { $in: invoiceData.timeEntries } });
        const totalHours = timeEntries.reduce((sum, entry) => sum + entry.hours, 0);
        invoiceData.amount = totalHours * contract.hourlyRate;
      }

      const invoice = new Invoice(invoiceData);
      await invoice.save();
      
      console.log('Invoice created successfully:', invoice.invoiceNumber);
      return invoice;
    } catch (error) {
      console.error('Error creating invoice:', error);
      throw error;
    }
  }

  async getInvoices(filters = {}) {
    try {
      console.log('Fetching invoices with filters:', filters);
      
      const query = {};
      
      if (filters.clientId) {
        query.clientId = filters.clientId;
      }
      
      if (filters.contractId) {
        query.contractId = filters.contractId;
      }
      
      if (filters.status) {
        query.status = filters.status;
      }

      if (filters.startDate && filters.endDate) {
        query.issueDate = {
          $gte: new Date(filters.startDate),
          $lte: new Date(filters.endDate)
        };
      }

      const invoices = await Invoice.find(query)
        .populate('clientId', 'companyName contactName')
        .populate('contractId', 'projectName')
        .sort({ issueDate: -1 });
      
      console.log(`Found ${invoices.length} invoices`);
      return invoices;
    } catch (error) {
      console.error('Error fetching invoices:', error);
      throw error;
    }
  }

  async getInvoiceById(invoiceId) {
    try {
      console.log('Fetching invoice by ID:', invoiceId);
      
      const invoice = await Invoice.findById(invoiceId)
        .populate('clientId', 'companyName contactName email')
        .populate('contractId', 'projectName hourlyRate')
        .populate('timeEntries');
      
      if (!invoice) {
        throw new Error('Invoice not found');
      }
      
      console.log('Invoice found:', invoice.invoiceNumber);
      return invoice;
    } catch (error) {
      console.error('Error fetching invoice:', error);
      throw error;
    }
  }

  async updateInvoice(invoiceId, updateData) {
    try {
      console.log('Updating invoice:', invoiceId, updateData);
      
      const invoice = await Invoice.findByIdAndUpdate(
        invoiceId,
        updateData,
        { new: true, runValidators: true }
      );
      
      if (!invoice) {
        throw new Error('Invoice not found');
      }
      
      console.log('Invoice updated successfully:', invoice.invoiceNumber);
      return invoice;
    } catch (error) {
      console.error('Error updating invoice:', error);
      throw error;
    }
  }

  async deleteInvoice(invoiceId) {
    try {
      console.log('Deleting invoice:', invoiceId);
      
      const invoice = await Invoice.findById(invoiceId);
      if (!invoice) {
        throw new Error('Invoice not found');
      }

      if (invoice.status === 'paid') {
        throw new Error('Cannot delete paid invoice');
      }

      await Invoice.findByIdAndDelete(invoiceId);
      console.log('Invoice deleted successfully:', invoice.invoiceNumber);
      return { success: true, message: 'Invoice deleted successfully' };
    } catch (error) {
      console.error('Error deleting invoice:', error);
      throw error;
    }
  }

  async markInvoiceAsPaid(invoiceId, paidDate = new Date()) {
    try {
      console.log('Marking invoice as paid:', invoiceId);
      
      const invoice = await this.updateInvoice(invoiceId, {
        status: 'paid',
        paidDate: paidDate
      });
      
      return invoice;
    } catch (error) {
      console.error('Error marking invoice as paid:', error);
      throw error;
    }
  }

  async getInvoiceStats() {
    try {
      console.log('Calculating invoice statistics');
      
      const stats = await Invoice.aggregate([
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
        paid: 0,
        paidAmount: 0,
        overdue: 0,
        overdueAmount: 0
      };

      stats.forEach(stat => {
        result.total += stat.count;
        result.totalAmount += stat.totalAmount;
        
        if (stat._id === 'pending') {
          result.pending = stat.count;
          result.pendingAmount = stat.totalAmount;
        } else if (stat._id === 'paid') {
          result.paid = stat.count;
          result.paidAmount = stat.totalAmount;
        } else if (stat._id === 'overdue') {
          result.overdue = stat.count;
          result.overdueAmount = stat.totalAmount;
        }
      });

      console.log('Invoice stats calculated:', result);
      return result;
    } catch (error) {
      console.error('Error calculating invoice stats:', error);
      throw error;
    }
  }
}

module.exports = new InvoiceService();