const express = require('express');
const UserService = require('../services/userService.js');
const { requireUser } = require('./middleware/auth.js');

const router = express.Router();

// POST /api/users - Create a new user with role
router.post('/', async (req, res) => {
  try {
    const { email, password, name, role } = req.body;

    console.log(`Creating user with email: ${email}, role: ${role}`);

    if (!email || !password) {
      return res.status(400).json({ 
        success: false, 
        error: 'Email and password are required' 
      });
    }

    if (role && !['client', 'engineer', 'admin'].includes(role)) {
      return res.status(400).json({ 
        success: false, 
        error: 'Role must be one of: client, engineer, admin' 
      });
    }

    const user = await UserService.create({ email, password, name, role });
    
    console.log(`User created successfully: ${user.email} with ID: ${user._id}`);
    
    return res.status(201).json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Error creating user:', error.message);
    return res.status(400).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// GET /api/users/:id - Get user by ID
router.get('/:id', requireUser, async (req, res) => {
  try {
    const { id } = req.params;

    console.log(`Fetching user with ID: ${id}`);

    if (!id) {
      return res.status(400).json({ 
        success: false, 
        error: 'User ID is required' 
      });
    }

    const user = await UserService.get(id);
    
    if (!user) {
      console.log(`User not found with ID: ${id}`);
      return res.status(404).json({ 
        success: false, 
        error: 'User not found' 
      });
    }

    console.log(`User fetched successfully: ${user.email}`);
    
    return res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Error fetching user:', error.message);
    return res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// GET /api/users - Get all users (admin only for now)
router.get('/', requireUser, async (req, res) => {
  try {
    console.log('Fetching all users');
    
    const users = await UserService.list();
    
    console.log(`Fetched ${users.length} users`);
    
    return res.status(200).json({
      success: true,
      data: users
    });
  } catch (error) {
    console.error('Error fetching users:', error.message);
    return res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

module.exports = router;