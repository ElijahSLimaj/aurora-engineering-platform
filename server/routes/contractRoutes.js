const express = require('express');
const ContractService = require('../services/contractService.js');
const { requireUser } = require('./middleware/auth.js');

const router = express.Router();

// GET /api/contracts - Get all contracts
router.get('/', requireUser, async (req, res) => {
  try {
    console.log('GET /api/contracts - Fetching contracts for user:', req.user.role);

    const filters = {};

    // Filter by user role
    if (req.user.role === 'client') {
      // For clients, we need to find their client record first
      const Client = require('../models/Client.js');
      const client = await Client.findOne({ email: req.user.email });
      if (client) {
        filters.clientId = client._id;
      }
    } else if (req.user.role === 'engineer') {
      // For engineers, find their engineer record
      const EngineerService = require('../services/engineerService.js');
      const engineer = await EngineerService.getByUserId(req.user._id);
      if (engineer) {
        filters.engineerId = engineer.id;
      }
    }
    // Admin can see all contracts (no filters)

    // Add query filters
    if (req.query.status) filters.status = req.query.status;
    if (req.query.clientId && req.user.role === 'admin') filters.clientId = req.query.clientId;
    if (req.query.engineerId && req.user.role === 'admin') filters.engineerId = req.query.engineerId;

    const contracts = await ContractService.getAll(filters);

    return res.status(200).json({
      success: true,
      data: { contracts }
    });
  } catch (error) {
    console.error('Error in GET /api/contracts:', error.message);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/contracts/:id - Get contract by ID
router.get('/:id', requireUser, async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`GET /api/contracts/${id} - Fetching contract by ID`);

    const contract = await ContractService.getById(id);

    // Check access permissions
    if (req.user.role === 'client') {
      const Client = require('../models/Client.js');
      const client = await Client.findOne({ email: req.user.email });
      if (!client || contract.clientId._id.toString() !== client._id.toString()) {
        return res.status(403).json({
          success: false,
          error: 'Access denied'
        });
      }
    } else if (req.user.role === 'engineer') {
      const EngineerService = require('../services/engineerService.js');
      const engineer = await EngineerService.getByUserId(req.user._id);
      if (!engineer || contract.engineerId._id.toString() !== engineer.id.toString()) {
        return res.status(403).json({
          success: false,
          error: 'Access denied'
        });
      }
    }

    return res.status(200).json({
      success: true,
      data: contract
    });
  } catch (error) {
    console.error(`Error in GET /api/contracts/${req.params.id}:`, error.message);

    if (error.message === 'Contract not found') {
      return res.status(404).json({
        success: false,
        error: error.message
      });
    }

    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/contracts - Create new contract (admin only)
router.post('/', requireUser, async (req, res) => {
  try {
    console.log('POST /api/contracts - Creating new contract');

    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Access denied. Admin role required.'
      });
    }

    const { clientId, engineerId, projectName, description, hourlyRate, hoursPerWeek, startDate, endDate } = req.body;

    if (!clientId || !engineerId || !projectName || !description || !hourlyRate || !hoursPerWeek || !startDate) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: clientId, engineerId, projectName, description, hourlyRate, hoursPerWeek, startDate'
      });
    }

    const contractData = {
      clientId,
      engineerId,
      projectName,
      description,
      hourlyRate,
      hoursPerWeek,
      startDate,
      endDate
    };

    const contract = await ContractService.create(contractData);

    return res.status(201).json({
      success: true,
      data: contract,
      message: 'Contract created successfully'
    });
  } catch (error) {
    console.error('Error in POST /api/contracts:', error.message);
    return res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// PUT /api/contracts/:id - Update contract (admin only)
router.put('/:id', requireUser, async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`PUT /api/contracts/${id} - Updating contract`);

    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Access denied. Admin role required.'
      });
    }

    const contract = await ContractService.update(id, req.body);

    return res.status(200).json({
      success: true,
      data: contract,
      message: 'Contract updated successfully'
    });
  } catch (error) {
    console.error(`Error in PUT /api/contracts/${req.params.id}:`, error.message);

    if (error.message === 'Contract not found') {
      return res.status(404).json({
        success: false,
        error: error.message
      });
    }

    return res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// DELETE /api/contracts/:id - Delete contract (admin only)
router.delete('/:id', requireUser, async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`DELETE /api/contracts/${id} - Deleting contract`);

    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Access denied. Admin role required.'
      });
    }

    const contract = await ContractService.delete(id);

    return res.status(200).json({
      success: true,
      data: contract,
      message: 'Contract deleted successfully'
    });
  } catch (error) {
    console.error(`Error in DELETE /api/contracts/${req.params.id}:`, error.message);

    if (error.message === 'Contract not found') {
      return res.status(404).json({
        success: false,
        error: error.message
      });
    }

    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;