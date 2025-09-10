const Contract = require('../models/Contract.js');
const EngineerRequest = require('../models/EngineerRequest.js');
const TimeEntry = require('../models/TimeEntry.js');
const Client = require('../models/Client.js');
const Engineer = require('../models/Engineer.js');

class DashboardService {
  static async getClientDashboard(clientId) {
    try {
      console.log('Generating client dashboard for:', clientId);

      // Get active contracts count
      const activeContracts = await Contract.countDocuments({
        clientId,
        status: 'active'
      });

      // Get pending requests count
      const pendingRequests = await EngineerRequest.countDocuments({
        clientId,
        status: { $in: ['pending', 'in_review', 'matched'] }
      });

      // Calculate total spent this month
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      const contracts = await Contract.find({
        clientId,
        status: 'active'
      });

      let totalSpent = 0;
      for (const contract of contracts) {
        const timeEntries = await TimeEntry.find({
          contractId: contract._id,
          status: 'approved',
          date: { $gte: startOfMonth }
        });

        const monthlyHours = timeEntries.reduce((sum, entry) => sum + entry.hours, 0);
        totalSpent += monthlyHours * contract.hourlyRate;
      }

      // Get recent activity
      const recentTimeEntries = await TimeEntry.find({
        contractId: { $in: contracts.map(c => c._id) }
      })
      .populate('contractId')
      .populate('engineerId', 'displayName')
      .sort({ createdAt: -1 })
      .limit(5);

      const recentActivity = recentTimeEntries.map(entry => ({
        id: entry._id,
        type: 'time_entry',
        description: `${entry.engineerId.displayName} logged ${entry.hours} hours on ${entry.contractId.projectName}`,
        timestamp: entry.createdAt
      }));

      const dashboardData = {
        activeContracts,
        pendingRequests,
        totalSpent: Math.round(totalSpent),
        recentActivity
      };

      console.log('Client dashboard generated successfully');
      return dashboardData;
    } catch (error) {
      console.error('Error generating client dashboard:', error.message);
      throw error;
    }
  }

  static async getEngineerDashboard(engineerId) {
    try {
      console.log('Generating engineer dashboard for:', engineerId);

      // Get active contracts count
      const activeContracts = await Contract.countDocuments({
        engineerId,
        status: 'active'
      });

      // Calculate hours this week
      const startOfWeek = new Date();
      startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
      startOfWeek.setHours(0, 0, 0, 0);

      const weeklyTimeEntries = await TimeEntry.find({
        engineerId,
        date: { $gte: startOfWeek }
      });

      const hoursThisWeek = weeklyTimeEntries.reduce((sum, entry) => sum + entry.hours, 0);

      // Calculate earnings
      const contracts = await Contract.find({
        engineerId,
        status: 'active'
      });

      let thisWeekEarnings = 0;
      for (const contract of contracts) {
        const weeklyEntries = weeklyTimeEntries.filter(
          entry => entry.contractId.toString() === contract._id.toString()
        );
        const weeklyHours = weeklyEntries.reduce((sum, entry) => sum + entry.hours, 0);
        thisWeekEarnings += weeklyHours * (contract.hourlyRate * 0.67); // Engineer gets 67% of client rate
      }

      // Calculate monthly earnings
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      const monthlyTimeEntries = await TimeEntry.find({
        engineerId,
        date: { $gte: startOfMonth },
        status: 'approved'
      });

      let thisMonthEarnings = 0;
      for (const contract of contracts) {
        const monthlyEntries = monthlyTimeEntries.filter(
          entry => entry.contractId.toString() === contract._id.toString()
        );
        const monthlyHours = monthlyEntries.reduce((sum, entry) => sum + entry.hours, 0);
        thisMonthEarnings += monthlyHours * (contract.hourlyRate * 0.67);
      }

      // Get recent activity
      const recentEntries = await TimeEntry.find({
        engineerId
      })
      .populate('contractId', 'projectName')
      .sort({ createdAt: -1 })
      .limit(5);

      const recentActivity = recentEntries.map(entry => ({
        id: entry._id,
        type: 'time_logged',
        description: `Logged ${entry.hours} hours on ${entry.contractId.projectName}`,
        timestamp: entry.createdAt
      }));

      const dashboardData = {
        activeContracts,
        hoursThisWeek: Math.round(hoursThisWeek * 10) / 10,
        earnings: {
          thisWeek: Math.round(thisWeekEarnings),
          thisMonth: Math.round(thisMonthEarnings)
        },
        recentActivity
      };

      console.log('Engineer dashboard generated successfully');
      return dashboardData;
    } catch (error) {
      console.error('Error generating engineer dashboard:', error.message);
      throw error;
    }
  }

  static async getAdminDashboard() {
    try {
      console.log('Generating admin dashboard');

      const engineers = await Engineer.countDocuments();
      const clients = await Client.countDocuments();
      const activeContracts = await Contract.countDocuments({ status: 'active' });

      // Calculate monthly revenue
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      const monthlyTimeEntries = await TimeEntry.find({
        date: { $gte: startOfMonth },
        status: 'approved'
      }).populate('contractId', 'hourlyRate');

      const monthlyRevenue = monthlyTimeEntries.reduce((sum, entry) => {
        return sum + (entry.hours * entry.contractId.hourlyRate * 0.33); // Aurora gets 33% margin
      }, 0);

      // Get recent activity
      const recentEngineers = await Engineer.find()
        .populate('userId', 'name')
        .sort({ createdAt: -1 })
        .limit(3);

      const recentContracts = await Contract.find()
        .populate('clientId', 'companyName')
        .populate('engineerId', 'displayName')
        .sort({ createdAt: -1 })
        .limit(2);

      const recentActivity = [
        ...recentEngineers.map(engineer => ({
          id: engineer._id,
          type: 'engineer_approved',
          description: `New engineer ${engineer.displayName} approved and added to platform`,
          timestamp: engineer.createdAt
        })),
        ...recentContracts.map(contract => ({
          id: contract._id,
          type: 'contract_signed',
          description: `Contract signed between ${contract.clientId.companyName} and ${contract.engineerId.displayName}`,
          timestamp: contract.createdAt
        }))
      ].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 5);

      const dashboardData = {
        engineers,
        clients,
        activeContracts,
        monthlyRevenue: Math.round(monthlyRevenue),
        recentActivity
      };

      console.log('Admin dashboard generated successfully');
      return dashboardData;
    } catch (error) {
      console.error('Error generating admin dashboard:', error.message);
      throw error;
    }
  }
}

module.exports = DashboardService;