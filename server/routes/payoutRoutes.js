const express = require('express');
const router = express.Router();
const payoutService = require('../services/payoutService');
const { requireUser } = require('./middleware/auth');

// Middleware to check if user is admin
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied. Admin role required.' });
  }
  next();
};

// Middleware to check if user is admin or engineer
const requireAdminOrEngineer = (req, res, next) => {
  if (req.user.role !== 'admin' && req.user.role !== 'engineer') {
    return res.status(403).json({ error: 'Access denied. Admin or engineer role required.' });
  }
  next();
};

// Create a new payout
router.post('/', requireUser, requireAdmin, async (req, res) => {
  try {
    console.log('POST /api/payouts - Creating payout:', req.body);
    
    const payout = await payoutService.createPayout(req.body);
    
    res.status(201).json({
      success: true,
      data: payout,
      message: 'Payout created successfully'
    });
  } catch (error) {
    console.error('Error in POST /api/payouts:', error);
    res.status(400).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Get all payouts with optional filters
router.get('/', requireUser, requireAdminOrEngineer, async (req, res) => {
  try {
    console.log('GET /api/payouts - Fetching payouts with query:', req.query);
    
    const filters = { ...req.query };
    
    // If engineer is requesting, filter by their engineer ID
    if (req.user.role === 'engineer') {
      filters.engineerId = req.user.engineerId;
    }

    const payouts = await payoutService.getPayouts(filters);
    
    res.json({
      success: true,
      data: { payouts }
    });
  } catch (error) {
    console.error('Error in GET /api/payouts:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Get payout by ID
router.get('/:id', requireUser, requireAdminOrEngineer, async (req, res) => {
  try {
    console.log('GET /api/payouts/:id - Fetching payout:', req.params.id);
    
    const payout = await payoutService.getPayoutById(req.params.id);
    
    // If engineer is requesting, ensure they own the payout
    if (req.user.role === 'engineer' && payout.engineerId._id.toString() !== req.user.engineerId) {
      return res.status(403).json({ 
        success: false, 
        error: 'Access denied. You can only view your own payouts.' 
      });
    }
    
    res.json({
      success: true,
      data: payout
    });
  } catch (error) {
    console.error('Error in GET /api/payouts/:id:', error);
    res.status(404).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Update payout
router.put('/:id', requireUser, requireAdmin, async (req, res) => {
  try {
    console.log('PUT /api/payouts/:id - Updating payout:', req.params.id, req.body);
    
    const payout = await payoutService.updatePayout(req.params.id, req.body);
    
    res.json({
      success: true,
      data: payout,
      message: 'Payout updated successfully'
    });
  } catch (error) {
    console.error('Error in PUT /api/payouts/:id:', error);
    res.status(400).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Process payout (make the payment)
router.post('/:id/process', requireUser, requireAdmin, async (req, res) => {
  try {
    console.log('POST /api/payouts/:id/process - Processing payout:', req.params.id);
    
    const payout = await payoutService.processPayout(req.params.id);
    
    res.json({
      success: true,
      data: payout,
      message: 'Payout processed successfully'
    });
  } catch (error) {
    console.error('Error in POST /api/payouts/:id/process:', error);
    res.status(400).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Get payout statistics
router.get('/stats/overview', requireUser, requireAdmin, async (req, res) => {
  try {
    console.log('GET /api/payouts/stats/overview - Fetching payout stats');
    
    const stats = await payoutService.getPayoutStats();
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error in GET /api/payouts/stats/overview:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

module.exports = router;