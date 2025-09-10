const express = require('express');
const EngineerService = require('../services/engineerService.js');
const { requireUser } = require('./middleware/auth.js');

const router = express.Router();

// POST /api/engineers - Create a new engineer
router.post('/', requireUser, async (req, res) => {
  try {
    const { displayName, skills, experience, hourlyRate, bio, availability } = req.body;

    console.log('Creating engineer for user:', req.user._id);

    if (!displayName || !skills || experience === undefined || !hourlyRate) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: displayName, skills, experience, hourlyRate'
      });
    }

    const engineerData = {
      userId: req.user._id,
      displayName,
      skills,
      experience,
      hourlyRate,
      bio,
      availability
    };

    const engineer = await EngineerService.create(engineerData);

    return res.status(201).json({
      success: true,
      data: engineer,
      message: 'Engineer profile created successfully'
    });
  } catch (error) {
    console.error('Error creating engineer:', error.message);
    return res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/engineers - Get all engineers (admin only)
router.get('/', requireUser, async (req, res) => {
  try {
    console.log('Fetching all engineers for user:', req.user.role);

    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Access denied. Admin role required.'
      });
    }

    const engineers = await EngineerService.getAll();

    return res.status(200).json({
      success: true,
      data: { engineers }
    });
  } catch (error) {
    console.error('Error fetching engineers:', error.message);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/engineers/profile - Get current user's engineer profile
router.get('/profile', requireUser, async (req, res) => {
  try {
    console.log('Fetching engineer profile for user:', req.user._id);

    if (req.user.role !== 'engineer') {
      return res.status(403).json({
        success: false,
        error: 'Access denied. Engineer role required.'
      });
    }

    const engineer = await EngineerService.getByUserId(req.user._id);

    if (!engineer) {
      return res.status(404).json({
        success: false,
        error: 'Engineer profile not found'
      });
    }

    return res.status(200).json({
      success: true,
      data: { profile: engineer }
    });
  } catch (error) {
    console.error('Error fetching engineer profile:', error.message);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// PUT /api/engineers/profile - Update current user's engineer profile
router.put('/profile', requireUser, async (req, res) => {
  try {
    console.log('Updating engineer profile for user:', req.user._id);

    if (req.user.role !== 'engineer') {
      return res.status(403).json({
        success: false,
        error: 'Access denied. Engineer role required.'
      });
    }

    const engineer = await EngineerService.getByUserId(req.user._id);
    if (!engineer) {
      return res.status(404).json({
        success: false,
        error: 'Engineer profile not found'
      });
    }

    const updatedEngineer = await EngineerService.update(engineer.id, req.body);

    return res.status(200).json({
      success: true,
      data: updatedEngineer,
      message: 'Profile updated successfully'
    });
  } catch (error) {
    console.error('Error updating engineer profile:', error.message);
    return res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/engineers/:id - Get engineer by ID
router.get('/:id', requireUser, async (req, res) => {
  try {
    const { id } = req.params;
    console.log('Fetching engineer by ID:', id);

    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'Engineer ID is required'
      });
    }

    const engineer = await EngineerService.getById(id);

    return res.status(200).json({
      success: true,
      data: engineer
    });
  } catch (error) {
    console.error('Error fetching engineer by ID:', error.message);
    
    if (error.message.includes('not found')) {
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

// PUT /api/engineers/:id - Update engineer by ID (admin only)
router.put('/:id', requireUser, async (req, res) => {
  try {
    const { id } = req.params;
    console.log('Updating engineer by ID:', id);

    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Access denied. Admin role required.'
      });
    }

    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'Engineer ID is required'
      });
    }

    const updatedEngineer = await EngineerService.update(id, req.body);

    return res.status(200).json({
      success: true,
      data: updatedEngineer,
      message: 'Engineer updated successfully'
    });
  } catch (error) {
    console.error('Error updating engineer:', error.message);
    
    if (error.message.includes('not found')) {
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

// DELETE /api/engineers/:id - Delete engineer by ID (admin only)
router.delete('/:id', requireUser, async (req, res) => {
  try {
    const { id } = req.params;
    console.log('Deleting engineer by ID:', id);

    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Access denied. Admin role required.'
      });
    }

    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'Engineer ID is required'
      });
    }

    await EngineerService.delete(id);

    return res.status(200).json({
      success: true,
      message: 'Engineer deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting engineer:', error.message);
    
    if (error.message.includes('not found')) {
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