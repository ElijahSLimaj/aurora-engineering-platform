const Engineer = require('../models/Engineer.js');
const User = require('../models/User.js');

class EngineerService {
  static async create(engineerData) {
    try {
      console.log('Creating engineer with data:', engineerData);
      
      // Validate required fields
      const { userId, displayName, skills, experience, hourlyRate, bio } = engineerData;
      
      if (!userId || !displayName || !skills || experience === undefined || !hourlyRate) {
        throw new Error('Missing required fields: userId, displayName, skills, experience, hourlyRate');
      }

      // Check if engineer already exists for this user
      const existingEngineer = await Engineer.findOne({ userId });
      if (existingEngineer) {
        throw new Error('Engineer profile already exists for this user');
      }

      // Verify user exists and is an engineer
      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }
      if (user.role !== 'engineer') {
        throw new Error('User must have engineer role');
      }

      const engineer = new Engineer({
        userId,
        displayName,
        skills: Array.isArray(skills) ? skills : [skills],
        experience: parseInt(experience),
        hourlyRate: parseFloat(hourlyRate),
        bio: bio || '',
        availability: engineerData.availability || 'available',
        status: 'pending'
      });

      const savedEngineer = await engineer.save();
      console.log('Engineer created successfully:', savedEngineer.auroraId);
      
      return await this.getById(savedEngineer._id);
    } catch (error) {
      console.error('Error creating engineer:', error.message);
      throw new Error(`Failed to create engineer: ${error.message}`);
    }
  }

  static async getAll() {
    try {
      console.log('Fetching all engineers');
      
      const engineers = await Engineer.find()
        .populate('userId', 'name email')
        .sort({ createdAt: -1 });

      const engineersWithUserData = engineers.map(engineer => ({
        id: engineer._id,
        auroraId: engineer.auroraId,
        name: engineer.userId.name || engineer.displayName,
        email: engineer.userId.email,
        displayName: engineer.displayName,
        skills: engineer.skills,
        experience: engineer.experience,
        hourlyRate: engineer.hourlyRate,
        availability: engineer.availability,
        bio: engineer.bio,
        status: engineer.status,
        activeContracts: engineer.activeContracts,
        joinDate: engineer.joinDate,
        rejectionReason: engineer.rejectionReason,
        createdAt: engineer.createdAt,
        updatedAt: engineer.updatedAt
      }));

      console.log(`Found ${engineersWithUserData.length} engineers`);
      return engineersWithUserData;
    } catch (error) {
      console.error('Error fetching engineers:', error.message);
      throw new Error(`Failed to fetch engineers: ${error.message}`);
    }
  }

  static async getById(id) {
    try {
      console.log('Fetching engineer by ID:', id);
      
      const engineer = await Engineer.findById(id).populate('userId', 'name email');
      if (!engineer) {
        throw new Error('Engineer not found');
      }

      const engineerData = {
        id: engineer._id,
        auroraId: engineer.auroraId,
        name: engineer.userId.name || engineer.displayName,
        email: engineer.userId.email,
        displayName: engineer.displayName,
        skills: engineer.skills,
        experience: engineer.experience,
        hourlyRate: engineer.hourlyRate,
        availability: engineer.availability,
        bio: engineer.bio,
        status: engineer.status,
        activeContracts: engineer.activeContracts,
        joinDate: engineer.joinDate,
        rejectionReason: engineer.rejectionReason,
        createdAt: engineer.createdAt,
        updatedAt: engineer.updatedAt
      };

      console.log('Engineer found:', engineer.auroraId);
      return engineerData;
    } catch (error) {
      console.error('Error fetching engineer by ID:', error.message);
      throw new Error(`Failed to fetch engineer: ${error.message}`);
    }
  }

  static async getByUserId(userId) {
    try {
      console.log('Fetching engineer by user ID:', userId);
      
      const engineer = await Engineer.findOne({ userId }).populate('userId', 'name email');
      if (!engineer) {
        return null;
      }

      return {
        id: engineer._id,
        auroraId: engineer.auroraId,
        name: engineer.userId.name || engineer.displayName,
        email: engineer.userId.email,
        displayName: engineer.displayName,
        skills: engineer.skills,
        experience: engineer.experience,
        hourlyRate: engineer.hourlyRate,
        availability: engineer.availability,
        bio: engineer.bio,
        status: engineer.status,
        activeContracts: engineer.activeContracts,
        joinDate: engineer.joinDate,
        rejectionReason: engineer.rejectionReason
      };
    } catch (error) {
      console.error('Error fetching engineer by user ID:', error.message);
      throw new Error(`Failed to fetch engineer: ${error.message}`);
    }
  }

  static async update(id, updateData) {
    try {
      console.log('Updating engineer:', id, 'with data:', updateData);
      
      const engineer = await Engineer.findById(id);
      if (!engineer) {
        throw new Error('Engineer not found');
      }

      // Update allowed fields
      const allowedFields = ['displayName', 'skills', 'experience', 'hourlyRate', 'availability', 'bio', 'status'];
      const updateFields = {};

      for (const field of allowedFields) {
        if (updateData[field] !== undefined) {
          updateFields[field] = updateData[field];
        }
      }

      if (updateFields.skills && Array.isArray(updateFields.skills)) {
        updateFields.skills = updateFields.skills;
      }

      if (updateFields.experience !== undefined) {
        updateFields.experience = parseInt(updateFields.experience);
      }

      if (updateFields.hourlyRate !== undefined) {
        updateFields.hourlyRate = parseFloat(updateFields.hourlyRate);
      }

      const updatedEngineer = await Engineer.findByIdAndUpdate(
        id,
        updateFields,
        { new: true, runValidators: true }
      ).populate('userId', 'name email');

      console.log('Engineer updated successfully:', updatedEngineer.auroraId);
      
      return {
        id: updatedEngineer._id,
        auroraId: updatedEngineer.auroraId,
        name: updatedEngineer.userId.name || updatedEngineer.displayName,
        email: updatedEngineer.userId.email,
        displayName: updatedEngineer.displayName,
        skills: updatedEngineer.skills,
        experience: updatedEngineer.experience,
        hourlyRate: updatedEngineer.hourlyRate,
        availability: updatedEngineer.availability,
        bio: updatedEngineer.bio,
        status: updatedEngineer.status,
        activeContracts: updatedEngineer.activeContracts,
        joinDate: updatedEngineer.joinDate,
        rejectionReason: updatedEngineer.rejectionReason
      };
    } catch (error) {
      console.error('Error updating engineer:', error.message);
      throw new Error(`Failed to update engineer: ${error.message}`);
    }
  }

  static async delete(id) {
    try {
      console.log('Deleting engineer:', id);
      
      const engineer = await Engineer.findById(id);
      if (!engineer) {
        throw new Error('Engineer not found');
      }

      await Engineer.findByIdAndDelete(id);
      console.log('Engineer deleted successfully:', engineer.auroraId);
      
      return true;
    } catch (error) {
      console.error('Error deleting engineer:', error.message);
      throw new Error(`Failed to delete engineer: ${error.message}`);
    }
  }

  static async approve(id) {
    try {
      console.log('Approving engineer:', id);
      
      const engineer = await Engineer.findById(id);
      if (!engineer) {
        throw new Error('Engineer not found');
      }

      engineer.status = 'active';
      engineer.rejectionReason = '';
      await engineer.save();

      console.log('Engineer approved successfully:', engineer.auroraId);
      return await this.getById(id);
    } catch (error) {
      console.error('Error approving engineer:', error.message);
      throw new Error(`Failed to approve engineer: ${error.message}`);
    }
  }

  static async reject(id, reason) {
    try {
      console.log('Rejecting engineer:', id, 'with reason:', reason);
      
      const engineer = await Engineer.findById(id);
      if (!engineer) {
        throw new Error('Engineer not found');
      }

      engineer.status = 'rejected';
      engineer.rejectionReason = reason || 'No reason provided';
      await engineer.save();

      console.log('Engineer rejected successfully:', engineer.auroraId);
      return await this.getById(id);
    } catch (error) {
      console.error('Error rejecting engineer:', error.message);
      throw new Error(`Failed to reject engineer: ${error.message}`);
    }
  }
}

module.exports = EngineerService;