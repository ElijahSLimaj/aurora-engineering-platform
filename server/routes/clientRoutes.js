const express = require('express');
const ClientService = require('../services/clientService.js');
const { requireUser } = require('./middleware/auth.js');

const router = express.Router();

// GET /api/clients - Get all clients
router.get('/', requireUser, async (req, res) => {
  try {
    console.log('GET /api/clients - Fetching all clients');
    
    const { search, status } = req.query;
    const filters = {};
    
    if (search) filters.search = search;
    if (status) filters.status = status;
    
    const clients = await ClientService.getAll(filters);
    
    return res.status(200).json({
      success: true,
      data: {
        clients
      }
    });
  } catch (error) {
    console.error('Error in GET /api/clients:', error.message);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/clients/stats - Get client statistics
router.get('/stats', requireUser, async (req, res) => {
  try {
    console.log('GET /api/clients/stats - Fetching client statistics');
    
    const stats = await ClientService.getStats();
    
    return res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error in GET /api/clients/stats:', error.message);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/clients/:id - Get client by ID
router.get('/:id', requireUser, async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`GET /api/clients/${id} - Fetching client by ID`);
    
    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'Client ID is required'
      });
    }
    
    const client = await ClientService.getById(id);
    
    return res.status(200).json({
      success: true,
      data: client
    });
  } catch (error) {
    console.error(`Error in GET /api/clients/${req.params.id}:`, error.message);
    
    if (error.message === 'Client not found') {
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

// POST /api/clients - Create new client
router.post('/', requireUser, async (req, res) => {
  try {
    console.log('POST /api/clients - Creating new client');
    
    const { companyName, contactName, email, phone, address, notes } = req.body;
    
    if (!companyName || !contactName || !email) {
      return res.status(400).json({
        success: false,
        error: 'Company name, contact name, and email are required'
      });
    }
    
    const clientData = {
      companyName,
      contactName,
      email,
      phone,
      address,
      notes
    };
    
    const client = await ClientService.create(clientData);
    
    return res.status(201).json({
      success: true,
      data: client,
      message: 'Client created successfully'
    });
  } catch (error) {
    console.error('Error in POST /api/clients:', error.message);
    
    if (error.message.includes('already exists')) {
      return res.status(409).json({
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

// PUT /api/clients/:id - Update client
router.put('/:id', requireUser, async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`PUT /api/clients/${id} - Updating client`);
    
    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'Client ID is required'
      });
    }
    
    const updateData = req.body;
    delete updateData._id; // Remove _id from update data if present
    
    const client = await ClientService.update(id, updateData);
    
    return res.status(200).json({
      success: true,
      data: client,
      message: 'Client updated successfully'
    });
  } catch (error) {
    console.error(`Error in PUT /api/clients/${req.params.id}:`, error.message);
    
    if (error.message === 'Client not found') {
      return res.status(404).json({
        success: false,
        error: error.message
      });
    }
    
    if (error.message.includes('already exists')) {
      return res.status(409).json({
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

// DELETE /api/clients/:id - Delete client
router.delete('/:id', requireUser, async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`DELETE /api/clients/${id} - Deleting client`);
    
    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'Client ID is required'
      });
    }
    
    const client = await ClientService.delete(id);
    
    return res.status(200).json({
      success: true,
      data: client,
      message: 'Client deleted successfully'
    });
  } catch (error) {
    console.error(`Error in DELETE /api/clients/${req.params.id}:`, error.message);
    
    if (error.message === 'Client not found') {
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