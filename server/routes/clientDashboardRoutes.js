const express = require('express');
const DashboardService = require('../services/dashboardService.js');
const ContractService = require('../services/contractService.js');
const TimeTrackingService = require('../services/timeTrackingService.js');
const { requireUser } = require('./middleware/auth.js');

const router = express.Router();

// Middleware to check client role
const requireClient = (req, res, next) => {
  if (req.user.role !== 'client') {
    return res.status(403).json({
      success: false,
      error: 'Access denied. Client role required.'
    });
  }
  next();
};

// GET /api/client/dashboard - Get client dashboard data
router.get('/dashboard', requireUser, requireClient, async (req, res) => {
  try {
    console.log('GET /api/client/dashboard - Fetching dashboard for client:', req.user.email);

    // Find client record
    const Client = require('../models/Client.js');
    const client = await Client.findOne({ email: req.user.email });
    if (!client) {
      return res.status(404).json({
        success: false,
        error: 'Client profile not found'
      });
    }

    const dashboardData = await DashboardService.getClientDashboard(client._id);

    return res.status(200).json({
      success: true,
      data: dashboardData
    });
  } catch (error) {
    console.error('Error in GET /api/client/dashboard:', error.message);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/client/contracts - Get active contracts for client
router.get('/contracts', requireUser, requireClient, async (req, res) => {
  try {
    console.log('GET /api/client/contracts - Fetching contracts for client:', req.user.email);

    // Find client record
    const Client = require('../models/Client.js');
    const client = await Client.findOne({ email: req.user.email });
    if (!client) {
      return res.status(404).json({
        success: false,
        error: 'Client profile not found'
      });
    }

    const contracts = await ContractService.getActiveContractsByClient(client._id);

    // Format contracts for frontend
    const formattedContracts = contracts.map(contract => ({
      id: contract._id,
      engineerId: contract.engineerId.auroraId,
      engineerName: contract.engineerId.displayName,
      projectName: contract.projectName,
      hourlyRate: contract.hourlyRate,
      hoursThisWeek: 0, // Will be calculated from time entries
      status: contract.status,
      startDate: contract.startDate
    }));

    // Calculate hours this week for each contract
    const startOfWeek = new Date();
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    for (const contract of formattedContracts) {
      const timeEntries = await TimeTrackingService.getByContract(contract.id, {
        startDate: startOfWeek.toISOString().split('T')[0]
      });
      contract.hoursThisWeek = timeEntries.reduce((sum, entry) => sum + entry.hours, 0);
    }

    return res.status(200).json({
      success: true,
      data: { contracts: formattedContracts }
    });
  } catch (error) {
    console.error('Error in GET /api/client/contracts:', error.message);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/client/time-entries - Get time entries for approval
router.get('/time-entries', requireUser, requireClient, async (req, res) => {
  try {
    console.log('GET /api/client/time-entries - Fetching time entries for client:', req.user.email);

    // Find client record
    const Client = require('../models/Client.js');
    const client = await Client.findOne({ email: req.user.email });
    if (!client) {
      return res.status(404).json({
        success: false,
        error: 'Client profile not found'
      });
    }

    // Get client's contracts
    const contracts = await ContractService.getActiveContractsByClient(client._id);
    const contractIds = contracts.map(c => c._id);

    // Get time entries for these contracts
    const timeEntries = await TimeTrackingService.getByContracts(contractIds, req.query);

    // Format time entries for frontend
    const formattedEntries = timeEntries.map(entry => ({
      id: entry._id,
      contractId: entry.contractId,
      engineerName: entry.engineerId.displayName,
      date: entry.date,
      hours: entry.hours,
      description: entry.description,
      status: entry.status
    }));

    return res.status(200).json({
      success: true,
      data: { timeEntries: formattedEntries }
    });
  } catch (error) {
    console.error('Error in GET /api/client/time-entries:', error.message);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/client/approve-time-entries - Approve time entries
router.post('/approve-time-entries', requireUser, requireClient, async (req, res) => {
  try {
    const { timeEntryIds } = req.body;
    console.log('POST /api/client/approve-time-entries - Approving entries:', timeEntryIds);

    if (!timeEntryIds || !Array.isArray(timeEntryIds)) {
      return res.status(400).json({
        success: false,
        error: 'timeEntryIds array is required'
      });
    }

    // Find client record
    const Client = require('../models/Client.js');
    const client = await Client.findOne({ email: req.user.email });
    if (!client) {
      return res.status(404).json({
        success: false,
        error: 'Client profile not found'
      });
    }

    // Verify client owns these time entries through contracts
    const contracts = await ContractService.getActiveContractsByClient(client._id);
    const contractIds = contracts.map(c => c._id.toString());

    for (const entryId of timeEntryIds) {
      const timeEntry = await TimeTrackingService.getById(entryId);
      if (!contractIds.includes(timeEntry.contractId.toString())) {
        return res.status(403).json({
          success: false,
          error: 'Access denied for time entry: ' + entryId
        });
      }
    }

    // Approve the time entries
    await TimeTrackingService.approveMultiple(timeEntryIds);

    return res.status(200).json({
      success: true,
      message: `${timeEntryIds.length} time entries approved successfully`
    });
  } catch (error) {
    console.error('Error in POST /api/client/approve-time-entries:', error.message);
    return res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;