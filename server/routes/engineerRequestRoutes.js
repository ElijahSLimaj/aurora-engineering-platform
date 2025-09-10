const express = require('express');
const EngineerRequestService = require('../services/engineerRequestService.js');
const { requireUser } = require('./middleware/auth.js');

const router = express.Router();

// GET /api/engineer-requests - Get all engineer requests
router.get('/', requireUser, async (req, res) => {
  try {
    console.log('GET /api/engineer-requests - Fetching requests for user:', req.user.role);

    const filters = {};

    // Filter by user role
    if (req.user.role === 'client') {
      // For clients, find their client record first
      const Client = require('../models/Client.js');
      const client = await Client.findOne({ email: req.user.email });
      if (client) {
        filters.clientId = client._id;
      }
    }
    // Admin and engineers can see all requests

    // Add query filters
    if (req.query.status) filters.status = req.query.status;
    if (req.query.clientId && req.user.role === 'admin') filters.clientId = req.query.clientId;

    const requests = await EngineerRequestService.getAll(filters);

    return res.status(200).json({
      success: true,
      data: { requests }
    });
  } catch (error) {
    console.error('Error in GET /api/engineer-requests:', error.message);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/engineer-requests/:id - Get engineer request by ID
router.get('/:id', requireUser, async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`GET /api/engineer-requests/${id} - Fetching request by ID`);

    const request = await EngineerRequestService.getById(id);

    // Check access permissions
    if (req.user.role === 'client') {
      const Client = require('../models/Client.js');
      const client = await Client.findOne({ email: req.user.email });
      if (!client || request.clientId._id.toString() !== client._id.toString()) {
        return res.status(403).json({
          success: false,
          error: 'Access denied'
        });
      }
    }

    return res.status(200).json({
      success: true,
      data: request
    });
  } catch (error) {
    console.error(`Error in GET /api/engineer-requests/${req.params.id}:`, error.message);

    if (error.message === 'Engineer request not found') {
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

// POST /api/engineer-requests - Create new engineer request
router.post('/', requireUser, async (req, res) => {
  try {
    console.log('POST /api/engineer-requests - Creating new request');

    if (req.user.role !== 'client') {
      return res.status(403).json({
        success: false,
        error: 'Access denied. Client role required.'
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

    const { skills, experienceLevel, hoursPerWeek, duration, budget, description } = req.body;

    if (!skills || !experienceLevel || !hoursPerWeek || !duration || !budget || !description) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: skills, experienceLevel, hoursPerWeek, duration, budget, description'
      });
    }

    const requestData = {
      clientId: client._id,
      skills,
      experienceLevel,
      hoursPerWeek,
      duration,
      budget,
      description
    };

    const engineerRequest = await EngineerRequestService.create(requestData);

    return res.status(201).json({
      success: true,
      data: engineerRequest,
      requestId: engineerRequest._id,
      message: 'Engineer request submitted successfully. You will receive engineer profiles within 24-48 hours.'
    });
  } catch (error) {
    console.error('Error in POST /api/engineer-requests:', error.message);
    return res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// PUT /api/engineer-requests/:id - Update engineer request
router.put('/:id', requireUser, async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`PUT /api/engineer-requests/${id} - Updating request`);

    const request = await EngineerRequestService.getById(id);

    // Check access permissions
    if (req.user.role === 'client') {
      const Client = require('../models/Client.js');
      const client = await Client.findOne({ email: req.user.email });
      if (!client || request.clientId._id.toString() !== client._id.toString()) {
        return res.status(403).json({
          success: false,
          error: 'Access denied'
        });
      }
    } else if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }

    const updatedRequest = await EngineerRequestService.update(id, req.body);

    return res.status(200).json({
      success: true,
      data: updatedRequest,
      message: 'Engineer request updated successfully'
    });
  } catch (error) {
    console.error(`Error in PUT /api/engineer-requests/${req.params.id}:`, error.message);

    if (error.message === 'Engineer request not found') {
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

// POST /api/engineer-requests/:id/match - Match engineers to request (admin only)
router.post('/:id/match', requireUser, async (req, res) => {
  try {
    const { id } = req.params;
    const { engineerIds } = req.body;

    console.log(`POST /api/engineer-requests/${id}/match - Matching engineers`);

    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Access denied. Admin role required.'
      });
    }

    if (!engineerIds || !Array.isArray(engineerIds)) {
      return res.status(400).json({
        success: false,
        error: 'engineerIds array is required'
      });
    }

    const request = await EngineerRequestService.matchEngineers(id, engineerIds);

    return res.status(200).json({
      success: true,
      data: request,
      message: 'Engineers matched successfully'
    });
  } catch (error) {
    console.error(`Error in POST /api/engineer-requests/${req.params.id}/match:`, error.message);

    if (error.message === 'Engineer request not found') {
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

// POST /api/engineer-requests/:id/select - Select engineer for request (client only)
router.post('/:id/select', requireUser, async (req, res) => {
  try {
    const { id } = req.params;
    const { engineerId } = req.body;

    console.log(`POST /api/engineer-requests/${id}/select - Selecting engineer`);

    if (req.user.role !== 'client') {
      return res.status(403).json({
        success: false,
        error: 'Access denied. Client role required.'
      });
    }

    const request = await EngineerRequestService.getById(id);

    // Check access permissions
    const Client = require('../models/Client.js');
    const client = await Client.findOne({ email: req.user.email });
    if (!client || request.clientId._id.toString() !== client._id.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }

    if (!engineerId) {
      return res.status(400).json({
        success: false,
        error: 'engineerId is required'
      });
    }

    const updatedRequest = await EngineerRequestService.selectEngineer(id, engineerId);

    return res.status(200).json({
      success: true,
      data: updatedRequest,
      message: 'Engineer selected successfully'
    });
  } catch (error) {
    console.error(`Error in POST /api/engineer-requests/${req.params.id}/select:`, error.message);

    if (error.message === 'Engineer request not found') {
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

module.exports = router;