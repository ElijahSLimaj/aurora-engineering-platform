const EngineerRequest = require('../models/EngineerRequest.js');
const Client = require('../models/Client.js');
const Engineer = require('../models/Engineer.js');

class EngineerRequestService {
  static async create(requestData) {
    try {
      console.log('Creating new engineer request:', requestData);

      // Validate client exists
      const client = await Client.findById(requestData.clientId);
      if (!client) {
        throw new Error('Client not found');
      }

      const engineerRequest = new EngineerRequest(requestData);
      const savedRequest = await engineerRequest.save();

      console.log('Engineer request created successfully:', savedRequest._id);
      return await this.getById(savedRequest._id);
    } catch (error) {
      console.error('Error creating engineer request:', error.message);
      throw error;
    }
  }

  static async getAll(filters = {}) {
    try {
      console.log('Fetching all engineer requests with filters:', filters);

      let query = {};

      if (filters.clientId) {
        query.clientId = filters.clientId;
      }

      if (filters.status) {
        query.status = filters.status;
      }

      const requests = await EngineerRequest.find(query)
        .populate('clientId', 'companyName contactName email')
        .populate('selectedEngineerId', 'auroraId displayName')
        .sort({ createdAt: -1 });

      console.log(`Found ${requests.length} engineer requests`);
      return requests;
    } catch (error) {
      console.error('Error fetching engineer requests:', error.message);
      throw error;
    }
  }

  static async getById(id) {
    try {
      console.log('Fetching engineer request by ID:', id);

      const request = await EngineerRequest.findById(id)
        .populate('clientId', 'companyName contactName email')
        .populate('matchedEngineers.engineerId', 'auroraId displayName skills hourlyRate')
        .populate('selectedEngineerId', 'auroraId displayName skills hourlyRate');

      if (!request) {
        throw new Error('Engineer request not found');
      }

      console.log('Engineer request found:', request._id);
      return request;
    } catch (error) {
      console.error('Error fetching engineer request by ID:', error.message);
      throw error;
    }
  }

  static async update(id, updateData) {
    try {
      console.log('Updating engineer request:', id);

      const request = await EngineerRequest.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
      ).populate('clientId', 'companyName contactName email')
       .populate('selectedEngineerId', 'auroraId displayName');

      if (!request) {
        throw new Error('Engineer request not found');
      }

      console.log('Engineer request updated successfully:', request._id);
      return request;
    } catch (error) {
      console.error('Error updating engineer request:', error.message);
      throw error;
    }
  }

  static async delete(id) {
    try {
      console.log('Deleting engineer request:', id);

      const request = await EngineerRequest.findByIdAndDelete(id);
      if (!request) {
        throw new Error('Engineer request not found');
      }

      console.log('Engineer request deleted successfully:', id);
      return request;
    } catch (error) {
      console.error('Error deleting engineer request:', error.message);
      throw error;
    }
  }

  static async matchEngineers(requestId, engineerIds) {
    try {
      console.log('Matching engineers to request:', requestId, engineerIds);

      const request = await EngineerRequest.findById(requestId);
      if (!request) {
        throw new Error('Engineer request not found');
      }

      const matchedEngineers = [];
      for (const engineerId of engineerIds) {
        const engineer = await Engineer.findById(engineerId);
        if (engineer && engineer.status === 'active') {
          matchedEngineers.push({
            engineerId,
            proposedRate: engineer.hourlyRate * 1.5, // Client pays 1.5x engineer rate
            status: 'proposed'
          });
        }
      }

      request.matchedEngineers = matchedEngineers;
      request.status = 'matched';
      await request.save();

      console.log('Engineers matched successfully to request:', requestId);
      return await this.getById(requestId);
    } catch (error) {
      console.error('Error matching engineers:', error.message);
      throw error;
    }
  }

  static async selectEngineer(requestId, engineerId) {
    try {
      console.log('Selecting engineer for request:', requestId, engineerId);

      const request = await EngineerRequest.findById(requestId);
      if (!request) {
        throw new Error('Engineer request not found');
      }

      request.selectedEngineerId = engineerId;
      request.status = 'completed';
      await request.save();

      console.log('Engineer selected successfully for request:', requestId);
      return await this.getById(requestId);
    } catch (error) {
      console.error('Error selecting engineer:', error.message);
      throw error;
    }
  }
}

module.exports = EngineerRequestService;