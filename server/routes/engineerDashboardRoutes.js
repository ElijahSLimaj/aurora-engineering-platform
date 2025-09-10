const express = require('express');
const DashboardService = require('../services/dashboardService.js');
const ContractService = require('../services/contractService.js');
const { requireUser } = require('./middleware/auth.js');

const router = express.Router();

// Middleware to check engineer role
const requireEngineer = (req, res, next) => {
  if (req.user.role !== 'engineer') {
    return res.status(403).json({
      success: false,
      error: 'Access denied. Engineer role required.'
    });
  }
  next();
};

// GET /api/engineer/dashboard - Get engineer dashboard data
router.get('/dashboard', requireUser, requireEngineer, async (req, res) => {
  try {
    console.log('GET /api/engineer/dashboard - Fetching dashboard for engineer:', req.user.email);

    // Find engineer record
    const EngineerService = require('../services/engineerService.js');
    const engineer = await EngineerService.getByUserId(req.user._id);
    if (!engineer) {
      return res.status(404).json({
        success: false,
        error: 'Engineer profile not found'
      });
    }

    const dashboardData = await DashboardService.getEngineerDashboard(engineer.id);

    return res.status(200).json({
      success: true,
      data: dashboardData
    });
  } catch (error) {
    console.error('Error in GET /api/engineer/dashboard:', error.message);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/engineer/contracts - Get contracts for engineer
router.get('/contracts', requireUser, requireEngineer, async (req, res) => {
  try {
    console.log('GET /api/engineer/contracts - Fetching contracts for engineer:', req.user.email);

    // Find engineer record
    const EngineerService = require('../services/engineerService.js');
    const engineer = await EngineerService.getByUserId(req.user._id);
    if (!engineer) {
      return res.status(404).json({
        success: false,
        error: 'Engineer profile not found'
      });
    }

    const contracts = await ContractService.getActiveContractsByEngineer(engineer.id);

    // Format contracts for frontend
    const formattedContracts = contracts.map(contract => ({
      id: contract._id,
      clientName: contract.clientId.companyName,
      projectName: contract.projectName,
      hourlyRate: Math.round(contract.hourlyRate * 0.67), // Engineer gets 67% of client rate
      status: contract.status,
      startDate: contract.startDate,
      description: contract.description
    }));

    return res.status(200).json({
      success: true,
      data: { contracts: formattedContracts }
    });
  } catch (error) {
    console.error('Error in GET /api/engineer/contracts:', error.message);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;