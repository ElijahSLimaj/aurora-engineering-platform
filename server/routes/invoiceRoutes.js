const express = require('express');
const router = express.Router();
const invoiceService = require('../services/invoiceService');
const { requireUser } = require('./middleware/auth');

// Middleware to check if user is admin or client
const requireAdminOrClient = (req, res, next) => {
  if (req.user.role !== 'admin' && req.user.role !== 'client') {
    return res.status(403).json({ error: 'Access denied. Admin or client role required.' });
  }
  next();
};

// Create a new invoice
router.post('/', requireUser, requireAdminOrClient, async (req, res) => {
  try {
    console.log('POST /api/invoices - Creating invoice:', req.body);
    
    const invoiceData = {
      ...req.body,
      // If client is creating invoice, use their client ID
      clientId: req.user.role === 'client' ? req.user.clientId : req.body.clientId
    };

    const invoice = await invoiceService.createInvoice(invoiceData);
    
    res.status(201).json({
      success: true,
      data: invoice,
      message: 'Invoice created successfully'
    });
  } catch (error) {
    console.error('Error in POST /api/invoices:', error);
    res.status(400).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Get all invoices with optional filters
router.get('/', requireUser, requireAdminOrClient, async (req, res) => {
  try {
    console.log('GET /api/invoices - Fetching invoices with query:', req.query);
    
    const filters = { ...req.query };
    
    // If client is requesting, filter by their client ID
    if (req.user.role === 'client') {
      filters.clientId = req.user.clientId;
    }

    const invoices = await invoiceService.getInvoices(filters);
    
    res.json({
      success: true,
      data: { invoices }
    });
  } catch (error) {
    console.error('Error in GET /api/invoices:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Get invoice by ID
router.get('/:id', requireUser, requireAdminOrClient, async (req, res) => {
  try {
    console.log('GET /api/invoices/:id - Fetching invoice:', req.params.id);
    
    const invoice = await invoiceService.getInvoiceById(req.params.id);
    
    // If client is requesting, ensure they own the invoice
    if (req.user.role === 'client' && invoice.clientId._id.toString() !== req.user.clientId) {
      return res.status(403).json({ 
        success: false, 
        error: 'Access denied. You can only view your own invoices.' 
      });
    }
    
    res.json({
      success: true,
      data: invoice
    });
  } catch (error) {
    console.error('Error in GET /api/invoices/:id:', error);
    res.status(404).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Update invoice
router.put('/:id', requireUser, requireAdminOrClient, async (req, res) => {
  try {
    console.log('PUT /api/invoices/:id - Updating invoice:', req.params.id, req.body);
    
    // Get invoice first to check ownership
    const existingInvoice = await invoiceService.getInvoiceById(req.params.id);
    
    // If client is updating, ensure they own the invoice
    if (req.user.role === 'client' && existingInvoice.clientId._id.toString() !== req.user.clientId) {
      return res.status(403).json({ 
        success: false, 
        error: 'Access denied. You can only update your own invoices.' 
      });
    }

    const invoice = await invoiceService.updateInvoice(req.params.id, req.body);
    
    res.json({
      success: true,
      data: invoice,
      message: 'Invoice updated successfully'
    });
  } catch (error) {
    console.error('Error in PUT /api/invoices/:id:', error);
    res.status(400).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Delete invoice
router.delete('/:id', requireUser, requireAdminOrClient, async (req, res) => {
  try {
    console.log('DELETE /api/invoices/:id - Deleting invoice:', req.params.id);
    
    // Get invoice first to check ownership
    const existingInvoice = await invoiceService.getInvoiceById(req.params.id);
    
    // If client is deleting, ensure they own the invoice
    if (req.user.role === 'client' && existingInvoice.clientId._id.toString() !== req.user.clientId) {
      return res.status(403).json({ 
        success: false, 
        error: 'Access denied. You can only delete your own invoices.' 
      });
    }

    const result = await invoiceService.deleteInvoice(req.params.id);
    
    res.json(result);
  } catch (error) {
    console.error('Error in DELETE /api/invoices/:id:', error);
    res.status(400).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Mark invoice as paid
router.post('/:id/mark-paid', requireUser, requireAdminOrClient, async (req, res) => {
  try {
    console.log('POST /api/invoices/:id/mark-paid - Marking invoice as paid:', req.params.id);
    
    const invoice = await invoiceService.markInvoiceAsPaid(req.params.id, req.body.paidDate);
    
    res.json({
      success: true,
      data: invoice,
      message: 'Invoice marked as paid successfully'
    });
  } catch (error) {
    console.error('Error in POST /api/invoices/:id/mark-paid:', error);
    res.status(400).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Get invoice statistics
router.get('/stats/overview', requireUser, async (req, res) => {
  try {
    console.log('GET /api/invoices/stats/overview - Fetching invoice stats');
    
    // Only admin can access all stats
    if (req.user.role !== 'admin') {
      return res.status(403).json({ 
        success: false, 
        error: 'Access denied. Admin role required.' 
      });
    }

    const stats = await invoiceService.getInvoiceStats();
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error in GET /api/invoices/stats/overview:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

module.exports = router;