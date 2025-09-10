const express = require('express');
const SeedService = require('../services/seedService.js');

const router = express.Router();

// POST /api/seed/admin - Create initial admin user
router.post('/admin', async (req, res) => {
  try {
    console.log('Received request to seed admin user');
    
    const result = await SeedService.seedAdmin();
    
    console.log('Admin seeding completed:', result.message);
    
    return res.status(200).json({
      success: true,
      message: result.message,
      created: result.created,
      data: result.data || null
    });
  } catch (error) {
    console.error('Error in admin seeding endpoint:', error.message);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/seed/test-data - Create sample test data
router.post('/test-data', async (req, res) => {
  try {
    console.log('Received request to seed test data');
    
    const result = await SeedService.seedTestData();
    
    console.log('Test data seeding completed:', result.message);
    
    return res.status(200).json({
      success: true,
      message: result.message,
      results: result.results
    });
  } catch (error) {
    console.error('Error in test data seeding endpoint:', error.message);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;