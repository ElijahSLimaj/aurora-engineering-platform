const Contract = require('../models/Contract.js');
const Client = require('../models/Client.js');
const Engineer = require('../models/Engineer.js');

class ContractService {
  static async create(contractData) {
    try {
      console.log('Creating new contract:', contractData);

      // Validate client exists
      const client = await Client.findById(contractData.clientId);
      if (!client) {
        throw new Error('Client not found');
      }

      // Validate engineer exists
      const engineer = await Engineer.findById(contractData.engineerId);
      if (!engineer) {
        throw new Error('Engineer not found');
      }

      const contract = new Contract(contractData);
      const savedContract = await contract.save();

      // Update client and engineer active contracts count
      await Client.findByIdAndUpdate(contractData.clientId, {
        $inc: { activeContracts: 1 }
      });

      await Engineer.findByIdAndUpdate(contractData.engineerId, {
        $inc: { activeContracts: 1 }
      });

      console.log('Contract created successfully:', savedContract._id);
      return await this.getById(savedContract._id);
    } catch (error) {
      console.error('Error creating contract:', error.message);
      throw error;
    }
  }

  static async getAll(filters = {}) {
    try {
      console.log('Fetching all contracts with filters:', filters);

      let query = {};

      if (filters.clientId) {
        query.clientId = filters.clientId;
      }

      if (filters.engineerId) {
        query.engineerId = filters.engineerId;
      }

      if (filters.status) {
        query.status = filters.status;
      }

      const contracts = await Contract.find(query)
        .populate('clientId', 'companyName contactName email')
        .populate('engineerId', 'auroraId displayName skills')
        .sort({ createdAt: -1 });

      console.log(`Found ${contracts.length} contracts`);
      return contracts;
    } catch (error) {
      console.error('Error fetching contracts:', error.message);
      throw error;
    }
  }

  static async getById(id) {
    try {
      console.log('Fetching contract by ID:', id);

      const contract = await Contract.findById(id)
        .populate('clientId', 'companyName contactName email')
        .populate('engineerId', 'auroraId displayName skills hourlyRate');

      if (!contract) {
        throw new Error('Contract not found');
      }

      console.log('Contract found:', contract._id);
      return contract;
    } catch (error) {
      console.error('Error fetching contract by ID:', error.message);
      throw error;
    }
  }

  static async update(id, updateData) {
    try {
      console.log('Updating contract:', id);

      const contract = await Contract.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
      ).populate('clientId', 'companyName contactName email')
       .populate('engineerId', 'auroraId displayName skills');

      if (!contract) {
        throw new Error('Contract not found');
      }

      console.log('Contract updated successfully:', contract._id);
      return contract;
    } catch (error) {
      console.error('Error updating contract:', error.message);
      throw error;
    }
  }

  static async delete(id) {
    try {
      console.log('Deleting contract:', id);

      const contract = await Contract.findById(id);
      if (!contract) {
        throw new Error('Contract not found');
      }

      // Update client and engineer active contracts count
      await Client.findByIdAndUpdate(contract.clientId, {
        $inc: { activeContracts: -1 }
      });

      await Engineer.findByIdAndUpdate(contract.engineerId, {
        $inc: { activeContracts: -1 }
      });

      await Contract.findByIdAndDelete(id);
      console.log('Contract deleted successfully:', id);

      return contract;
    } catch (error) {
      console.error('Error deleting contract:', error.message);
      throw error;
    }
  }

  static async getActiveContractsByClient(clientId) {
    try {
      console.log('Fetching active contracts for client:', clientId);

      const contracts = await Contract.find({
        clientId,
        status: 'active'
      }).populate('engineerId', 'auroraId displayName');

      return contracts;
    } catch (error) {
      console.error('Error fetching client contracts:', error.message);
      throw error;
    }
  }

  static async getActiveContractsByEngineer(engineerId) {
    try {
      console.log('Fetching active contracts for engineer:', engineerId);

      const contracts = await Contract.find({
        engineerId,
        status: 'active'
      }).populate('clientId', 'companyName contactName');

      return contracts;
    } catch (error) {
      console.error('Error fetching engineer contracts:', error.message);
      throw error;
    }
  }
}

module.exports = ContractService;