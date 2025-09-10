const express = require('express');
const router = express.Router();
const financialService = require('../services/financialService');
const { requireUser } = require('./middleware/auth');

// Middleware to check if user is admin
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied. Admin role required.' });
  }
  next();
};

// Get financial overview (admin only)
router.get('/overview', requireUser, requireAdmin, async (req, res) => {
  try {
    console.log('GET /api/financial-overview - Fetching financial overview');
    
    const overview = await financialService.getFinancialOverview();
    
    res.json({
      success: true,
      data: overview
    });
  } catch (error) {
    console.error('Error in GET /api/financial-overview:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Get monthly financial summary (admin only)
router.get('/monthly/:year?', requireUser, requireAdmin, async (req, res) => {
  try {
    const year = req.params.year ? parseInt(req.params.year) : new Date().getFullYear();
    console.log('GET /api/financial-overview/monthly - Fetching monthly summary for year:', year);
    
    const summary = await financialService.getMonthlyFinancialSummary(year);
    
    res.json({
      success: true,
      data: { year, monthlySummary: summary }
    });
  } catch (error) {
    console.error('Error in GET /api/financial-overview/monthly:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Get client financial summary
router.get('/client/:clientId', requireUser, async (req, res) => {
  try {
    console.log('GET /api/financial-overview/client/:clientId - Fetching client summary:', req.params.clientId);
    
    // Check if user has access to this client's data
    if (req.user.role === 'client' && req.user.clientId !== req.params.clientId) {
      return res.status(403).json({ 
        success: false, 
        error: 'Access denied. You can only view your own financial summary.' 
      });
    }

    if (req.user.role === 'engineer') {
      return res.status(403).json({ 
        success: false, 
        error: 'Access denied. Engineers cannot view client financial summaries.' 
      });
    }
    
    const summary = await financialService.getClientFinancialSummary(req.params.clientId);
    
    res.json({
      success: true,
      data: summary
    });
  } catch (error) {
    console.error('Error in GET /api/financial-overview/client/:clientId:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Get engineer financial summary
router.get('/engineer/:engineerId', requireUser, async (req, res) => {
  try {
    console.log('GET /api/financial-overview/engineer/:engineerId - Fetching engineer summary:', req.params.engineerId);
    
    // Check if user has access to this engineer's data
    if (req.user.role === 'engineer' && req.user.engineerId !== req.params.engineerId) {
      return res.status(403).json({ 
        success: false, 
        error: 'Access denied. You can only view your own financial summary.' 
      });
    }

    if (req.user.role === 'client') {
      return res.status(403).json({ 
        success: false, 
        error: 'Access denied. Clients cannot view engineer financial summaries.' 
      });
    }
    
    const summary = await financialService.getEngineerFinancialSummary(req.params.engineerId);
    
    res.json({
      success: true,
      data: summary
    });
  } catch (error) {
    console.error('Error in GET /api/financial-overview/engineer/:engineerId:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

module.exports = router;