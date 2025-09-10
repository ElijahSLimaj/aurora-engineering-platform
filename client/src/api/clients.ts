import api from './api';

// Description: Get client dashboard data
// Endpoint: GET /api/client/dashboard
// Request: {}
// Response: { activeContracts: number, pendingRequests: number, totalSpent: number, recentActivity: Array<{ id: string, type: string, description: string, timestamp: string }> }
export const getClientDashboard = async () => {
  try {
    const response = await api.get('/api/client/dashboard');
    return response.data.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get active contracts for client
// Endpoint: GET /api/client/contracts
// Request: {}
// Response: { contracts: Array<{ id: string, engineerId: string, engineerName: string, projectName: string, hourlyRate: number, hoursThisWeek: number, status: string, startDate: string }> }
export const getActiveContracts = async () => {
  try {
    const response = await api.get('/api/client/contracts');
    return response.data.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Submit engineer request
// Endpoint: POST /api/engineer-requests
// Request: { skills: string[], experienceLevel: string, hoursPerWeek: number, duration: string, budget: { min: number, max: number }, description: string }
// Response: { success: boolean, requestId: string, message: string }
export const submitEngineerRequest = async (data: {
  skills: string[];
  experienceLevel: string;
  hoursPerWeek: number;
  duration: string;
  budget: { min: number; max: number };
  description: string;
}) => {
  try {
    const response = await api.post('/api/engineer-requests', data);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get time entries for approval
// Endpoint: GET /api/client/time-entries
// Request: { contractId?: string, status?: string }
// Response: { timeEntries: Array<{ id: string, contractId: string, engineerName: string, date: string, hours: number, description: string, status: string }> }
export const getTimeEntriesForApproval = async (params?: { contractId?: string; status?: string }) => {
  try {
    const response = await api.get('/api/client/time-entries', { params });
    return response.data.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Approve time entries
// Endpoint: POST /api/client/approve-time-entries
// Request: { timeEntryIds: string[] }
// Response: { success: boolean, message: string }
export const approveTimeEntries = async (timeEntryIds: string[]) => {
  try {
    const response = await api.post('/api/client/approve-time-entries', { timeEntryIds });
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};