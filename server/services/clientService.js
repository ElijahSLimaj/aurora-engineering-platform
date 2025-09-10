const Client = require('../models/Client.js');

class ClientService {
  static async create(clientData) {
    try {
      console.log('Creating new client:', clientData.companyName);
      
      // Check if client with email already exists
      const existingClient = await Client.findOne({ email: clientData.email });
      if (existingClient) {
        throw new Error('Client with this email already exists');
      }

      const client = new Client(clientData);
      const savedClient = await client.save();
      
      console.log('Client created successfully:', savedClient._id);
      return savedClient;
    } catch (error) {
      console.error('Error creating client:', error.message);
      throw error;
    }
  }

  static async getAll(filters = {}) {
    try {
      console.log('Fetching all clients with filters:', filters);
      
      let query = {};
      
      // Add search functionality
      if (filters.search) {
        query.$or = [
          { companyName: { $regex: filters.search, $options: 'i' } },
          { contactName: { $regex: filters.search, $options: 'i' } },
          { email: { $regex: filters.search, $options: 'i' } }
        ];
      }
      
      // Add status filter
      if (filters.status) {
        query.status = filters.status;
      }

      const clients = await Client.find(query).sort({ createdAt: -1 });
      console.log(`Found ${clients.length} clients`);
      
      return clients;
    } catch (error) {
      console.error('Error fetching clients:', error.message);
      throw error;
    }
  }

  static async getById(id) {
    try {
      console.log('Fetching client by ID:', id);
      
      const client = await Client.findById(id);
      if (!client) {
        throw new Error('Client not found');
      }
      
      console.log('Client found:', client.companyName);
      return client;
    } catch (error) {
      console.error('Error fetching client by ID:', error.message);
      throw error;
    }
  }

  static async update(id, updateData) {
    try {
      console.log('Updating client:', id);
      
      // If email is being updated, check for duplicates
      if (updateData.email) {
        const existingClient = await Client.findOne({ 
          email: updateData.email, 
          _id: { $ne: id } 
        });
        if (existingClient) {
          throw new Error('Client with this email already exists');
        }
      }

      const client = await Client.findByIdAndUpdate(
        id, 
        { ...updateData, lastActivity: new Date() }, 
        { new: true, runValidators: true }
      );
      
      if (!client) {
        throw new Error('Client not found');
      }
      
      console.log('Client updated successfully:', client.companyName);
      return client;
    } catch (error) {
      console.error('Error updating client:', error.message);
      throw error;
    }
  }

  static async delete(id) {
    try {
      console.log('Deleting client:', id);
      
      const client = await Client.findByIdAndDelete(id);
      if (!client) {
        throw new Error('Client not found');
      }
      
      console.log('Client deleted successfully:', client.companyName);
      return client;
    } catch (error) {
      console.error('Error deleting client:', error.message);
      throw error;
    }
  }

  static async getStats() {
    try {
      console.log('Fetching client statistics');
      
      const totalClients = await Client.countDocuments();
      const activeClients = await Client.countDocuments({ status: 'active' });
      const totalRevenue = await Client.aggregate([
        { $group: { _id: null, total: { $sum: '$totalSpent' } } }
      ]);
      
      const stats = {
        totalClients,
        activeClients,
        inactiveClients: totalClients - activeClients,
        totalRevenue: totalRevenue[0]?.total || 0,
      };
      
      console.log('Client stats calculated:', stats);
      return stats;
    } catch (error) {
      console.error('Error fetching client stats:', error.message);
      throw error;
    }
  }
}

module.exports = ClientService;