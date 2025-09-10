const express = require('express');
const router = express.Router();
const engineerService = require('../services/engineerService');
const dashboardService = require('../services/dashboardService');
const financialService = require('../services/financialService');
const { requireUser } = require('./middleware/auth');

// Middleware to check if user is admin
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied. Admin role required.' });
  }
  next();
};

// Get admin dashboard
router.get('/dashboard', requireUser, requireAdmin, async (req, res) => {
  try {
    console.log('GET /api/admin/dashboard - Fetching admin dashboard');
    
    const dashboardData = await dashboardService.getAdminDashboard();
    
    res.json({
      success: true,
      data: dashboardData
    });
  } catch (error) {
    console.error('Error in GET /api/admin/dashboard:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Get engineers for admin management
router.get('/engineers', requireUser, requireAdmin, async (req, res) => {
  try {
    console.log('GET /api/admin/engineers - Fetching engineers for admin');
    
    const filters = req.query;
    const engineers = await engineerService.getAllEngineers(filters);
    
    res.json({
      success: true,
      data: { engineers }
    });
  } catch (error) {
    console.error('Error in GET /api/admin/engineers:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Approve engineer
router.post('/engineers/:id/approve', requireUser, requireAdmin, async (req, res) => {
  try {
    console.log('POST /api/admin/engineers/:id/approve - Approving engineer:', req.params.id);
    
    const engineer = await engineerService.approveEngineer(req.params.id);
    
    res.json({
      success: true,
      data: engineer,
      message: 'Engineer approved successfully'
    });
  } catch (error) {
    console.error('Error in POST /api/admin/engineers/:id/approve:', error);
    res.status(400).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Reject engineer
router.post('/engineers/:id/reject', requireUser, requireAdmin, async (req, res) => {
  try {
    console.log('POST /api/admin/engineers/:id/reject - Rejecting engineer:', req.params.id);
    
    const { reason } = req.body;
    const engineer = await engineerService.rejectEngineer(req.params.id, reason);
    
    res.json({
      success: true,
      data: engineer,
      message: 'Engineer rejected successfully'
    });
  } catch (error) {
    console.error('Error in POST /api/admin/engineers/:id/reject:', error);
    res.status(400).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Get billing overview
router.get('/billing', requireUser, requireAdmin, async (req, res) => {
  try {
    console.log('GET /api/admin/billing - Fetching billing overview');
    
    const billingData = await financialService.getFinancialOverview();
    
    res.json({
      success: true,
      data: billingData
    });
  } catch (error) {
    console.error('Error in GET /api/admin/billing:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

module.exports = router;