const TimeEntry = require('../models/TimeEntry.js');
const Engineer = require('../models/Engineer.js');

class TimeTrackingService {
  static async create(timeEntryData) {
    try {
      console.log('Creating time entry:', timeEntryData);

      const { engineerId, contractId, date, hours, description } = timeEntryData;

      if (!engineerId || !contractId || !date || !hours || !description) {
        throw new Error('Missing required fields: engineerId, contractId, date, hours, description');
      }

      // Validate engineer exists
      const engineer = await Engineer.findById(engineerId);
      if (!engineer) {
        throw new Error('Engineer not found');
      }

      const timeEntry = new TimeEntry({
        engineerId,
        contractId,
        date: new Date(date),
        hours: parseFloat(hours),
        description,
        status: 'pending'
      });

      const savedEntry = await timeEntry.save();
      console.log('Time entry created successfully:', savedEntry._id);

      return await this.getById(savedEntry._id);
    } catch (error) {
      console.error('Error creating time entry:', error.message);
      throw error;
    }
  }

  static async getByEngineer(engineerId, filters = {}) {
    try {
      console.log('Fetching time entries for engineer:', engineerId);

      let query = { engineerId };

      if (filters.startDate) {
        query.date = { $gte: new Date(filters.startDate) };
      }

      if (filters.endDate) {
        if (query.date) {
          query.date.$lte = new Date(filters.endDate);
        } else {
          query.date = { $lte: new Date(filters.endDate) };
        }
      }

      if (filters.status) {
        query.status = filters.status;
      }

      const timeEntries = await TimeEntry.find(query)
        .populate('contractId', 'projectName clientId')
        .sort({ date: -1 });

      console.log(`Found ${timeEntries.length} time entries for engineer`);
      return timeEntries;
    } catch (error) {
      console.error('Error fetching time entries by engineer:', error.message);
      throw error;
    }
  }

  static async getByContract(contractId, filters = {}) {
    try {
      console.log('Fetching time entries for contract:', contractId);

      let query = { contractId };

      if (filters.startDate) {
        query.date = { $gte: new Date(filters.startDate) };
      }

      if (filters.endDate) {
        if (query.date) {
          query.date.$lte = new Date(filters.endDate);
        } else {
          query.date = { $lte: new Date(filters.endDate) };
        }
      }

      if (filters.status) {
        query.status = filters.status;
      }

      const timeEntries = await TimeEntry.find(query)
        .populate('engineerId', 'displayName')
        .sort({ date: -1 });

      console.log(`Found ${timeEntries.length} time entries for contract`);
      return timeEntries;
    } catch (error) {
      console.error('Error fetching time entries by contract:', error.message);
      throw error;
    }
  }

  static async getByContracts(contractIds, filters = {}) {
    try {
      console.log('Fetching time entries for contracts:', contractIds);

      let query = { contractId: { $in: contractIds } };

      if (filters.status) {
        query.status = filters.status;
      }

      const timeEntries = await TimeEntry.find(query)
        .populate('engineerId', 'displayName')
        .populate('contractId', 'projectName')
        .sort({ date: -1 });

      console.log(`Found ${timeEntries.length} time entries for contracts`);
      return timeEntries;
    } catch (error) {
      console.error('Error fetching time entries by contracts:', error.message);
      throw error;
    }
  }

  static async getById(id) {
    try {
      console.log('Fetching time entry by ID:', id);

      const timeEntry = await TimeEntry.findById(id)
        .populate('engineerId', 'displayName auroraId')
        .populate('contractId', 'projectName');

      if (!timeEntry) {
        throw new Error('Time entry not found');
      }

      console.log('Time entry found:', timeEntry._id);
      return timeEntry;
    } catch (error) {
      console.error('Error fetching time entry by ID:', error.message);
      throw error;
    }
  }

  static async update(id, updateData) {
    try {
      console.log('Updating time entry:', id);

      const allowedFields = ['date', 'hours', 'description', 'status'];
      const updateFields = {};

      for (const field of allowedFields) {
        if (updateData[field] !== undefined) {
          updateFields[field] = updateData[field];
        }
      }

      if (updateFields.date) {
        updateFields.date = new Date(updateFields.date);
      }

      if (updateFields.hours) {
        updateFields.hours = parseFloat(updateFields.hours);
      }

      const timeEntry = await TimeEntry.findByIdAndUpdate(
        id,
        updateFields,
        { new: true, runValidators: true }
      ).populate('engineerId', 'displayName auroraId')
       .populate('contractId', 'projectName');

      if (!timeEntry) {
        throw new Error('Time entry not found');
      }

      console.log('Time entry updated successfully:', timeEntry._id);
      return timeEntry;
    } catch (error) {
      console.error('Error updating time entry:', error.message);
      throw error;
    }
  }

  static async delete(id) {
    try {
      console.log('Deleting time entry:', id);

      const timeEntry = await TimeEntry.findByIdAndDelete(id);
      if (!timeEntry) {
        throw new Error('Time entry not found');
      }

      console.log('Time entry deleted successfully:', id);
      return timeEntry;
    } catch (error) {
      console.error('Error deleting time entry:', error.message);
      throw error;
    }
  }

  static async approve(id) {
    try {
      console.log('Approving time entry:', id);

      const timeEntry = await TimeEntry.findByIdAndUpdate(
        id,
        { status: 'approved' },
        { new: true }
      );

      if (!timeEntry) {
        throw new Error('Time entry not found');
      }

      console.log('Time entry approved successfully:', id);
      return timeEntry;
    } catch (error) {
      console.error('Error approving time entry:', error.message);
      throw error;
    }
  }

  static async approveMultiple(ids) {
    try {
      console.log('Approving multiple time entries:', ids);

      const result = await TimeEntry.updateMany(
        { _id: { $in: ids } },
        { status: 'approved' }
      );

      console.log(`Approved ${result.modifiedCount} time entries`);
      return result;
    } catch (error) {
      console.error('Error approving multiple time entries:', error.message);
      throw error;
    }
  }

  static async reject(id, reason = '') {
    try {
      console.log('Rejecting time entry:', id);

      const timeEntry = await TimeEntry.findByIdAndUpdate(
        id,
        { 
          status: 'rejected',
          rejectionReason: reason
        },
        { new: true }
      );

      if (!timeEntry) {
        throw new Error('Time entry not found');
      }

      console.log('Time entry rejected successfully:', id);
      return timeEntry;
    } catch (error) {
      console.error('Error rejecting time entry:', error.message);
      throw error;
    }
  }
}

module.exports = TimeTrackingService;