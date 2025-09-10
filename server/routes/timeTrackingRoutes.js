const express = require('express');
const TimeTrackingService = require('../services/timeTrackingService.js');
const EngineerService = require('../services/engineerService.js');
const { requireUser } = require('./middleware/auth.js');

const router = express.Router();

// POST /api/time-tracking - Create a new time entry
router.post('/', requireUser, async (req, res) => {
  try {
    console.log('Creating time entry for user:', req.user._id);

    if (req.user.role !== 'engineer') {
      return res.status(403).json({
        success: false,
        error: 'Access denied. Engineer role required.'
      });
    }

    // Get engineer profile
    const engineer = await EngineerService.getByUserId(req.user._id);
    if (!engineer) {
      return res.status(404).json({
        success: false,
        error: 'Engineer profile not found'
      });
    }

    const { contractId, date, hours, description } = req.body;

    if (!contractId || !date || !hours || !description) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: contractId, date, hours, description'
      });
    }

    // For now, we'll use a mock project name based on contractId
    // In a real implementation, this would come from a Contract model
    const projectName = `Project ${contractId}`;

    const timeEntryData = {
      engineerId: engineer.id,
      contractId,
      projectName,
      date,
      hours,
      description
    };

    const timeEntry = await TimeTrackingService.create(timeEntryData);

    return res.status(201).json({
      success: true,
      timeEntryId: timeEntry.id,
      message: 'Time entry logged successfully'
    });
  } catch (error) {
    console.error('Error creating time entry:', error.message);
    return res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/time-tracking - Get time entries for current engineer
router.get('/', requireUser, async (req, res) => {
  try {
    console.log('Fetching time entries for user:', req.user._id);

    if (req.user.role !== 'engineer') {
      return res.status(403).json({
        success: false,
        error: 'Access denied. Engineer role required.'
      });
    }

    // Get engineer profile
    const engineer = await EngineerService.getByUserId(req.user._id);
    if (!engineer) {
      return res.status(404).json({
        success: false,
        error: 'Engineer profile not found'
      });
    }

    const { startDate, endDate, status } = req.query;
    const filters = {};

    if (startDate) filters.startDate = startDate;
    if (endDate) filters.endDate = endDate;
    if (status) filters.status = status;

    const timeEntries = await TimeTrackingService.getByEngineerId(engineer.id, filters);

    return res.status(200).json({
      success: true,
      data: { timeEntries }
    });
  } catch (error) {
    console.error('Error fetching time entries:', error.message);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/time-tracking/:id - Get specific time entry
router.get('/:id', requireUser, async (req, res) => {
  try {
    const { id } = req.params;
    console.log('Fetching time entry by ID:', id);

    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'Time entry ID is required'
      });
    }

    const timeEntry = await TimeTrackingService.getById(id);

    // Check if user has access to this time entry
    if (req.user.role === 'engineer') {
      const engineer = await EngineerService.getByUserId(req.user._id);
      if (!engineer || timeEntry.engineerId !== engineer.id) {
        return res.status(403).json({
          success: false,
          error: 'Access denied'
        });
      }
    } else if (req.user.role !== 'admin' && req.user.role !== 'client') {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }

    return res.status(200).json({
      success: true,
      data: timeEntry
    });
  } catch (error) {
    console.error('Error fetching time entry by ID:', error.message);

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

// PUT /api/time-tracking/:id - Update time entry
router.put('/:id', requireUser, async (req, res) => {
  try {
    const { id } = req.params;
    console.log('Updating time entry:', id);

    if (req.user.role !== 'engineer') {
      return res.status(403).json({
        success: false,
        error: 'Access denied. Engineer role required.'
      });
    }

    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'Time entry ID is required'
      });
    }

    // Get engineer profile
    const engineer = await EngineerService.getByUserId(req.user._id);
    if (!engineer) {
      return res.status(404).json({
        success: false,
        error: 'Engineer profile not found'
      });
    }

    // Verify ownership
    const existingEntry = await TimeTrackingService.getById(id);
    if (existingEntry.engineerId !== engineer.id) {
      return res.status(403).json({
        success: false,
        error: 'Access denied. You can only update your own time entries.'
      });
    }

    const updatedTimeEntry = await TimeTrackingService.update(id, req.body);

    return res.status(200).json({
      success: true,
      data: updatedTimeEntry,
      message: 'Time entry updated successfully'
    });
  } catch (error) {
    console.error('Error updating time entry:', error.message);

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

// DELETE /api/time-tracking/:id - Delete time entry
router.delete('/:id', requireUser, async (req, res) => {
  try {
    const { id } = req.params;
    console.log('Deleting time entry:', id);

    if (req.user.role !== 'engineer') {
      return res.status(403).json({
        success: false,
        error: 'Access denied. Engineer role required.'
      });
    }

    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'Time entry ID is required'
      });
    }

    // Get engineer profile
    const engineer = await EngineerService.getByUserId(req.user._id);
    if (!engineer) {
      return res.status(404).json({
        success: false,
        error: 'Engineer profile not found'
      });
    }

    // Verify ownership
    const existingEntry = await TimeTrackingService.getById(id);
    if (existingEntry.engineerId !== engineer.id) {
      return res.status(403).json({
        success: false,
        error: 'Access denied. You can only delete your own time entries.'
      });
    }

    await TimeTrackingService.delete(id);

    return res.status(200).json({
      success: true,
      message: 'Time entry deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting time entry:', error.message);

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