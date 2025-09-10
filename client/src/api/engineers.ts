import api from './api';

// Description: Get engineer dashboard data
// Endpoint: GET /api/engineer/dashboard
// Request: {}
// Response: { activeContracts: number, hoursThisWeek: number, earnings: { thisWeek: number, thisMonth: number }, recentActivity: Array<{ id: string, type: string, description: string, timestamp: string }> }
export const getEngineerDashboard = async () => {
  try {
    const response = await api.get('/api/engineer/dashboard');
    return response.data.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get engineer time entries
// Endpoint: GET /api/time-tracking
// Request: { startDate?: string, endDate?: string }
// Response: { timeEntries: Array<{ id: string, contractId: string, projectName: string, date: string, hours: number, description: string, status: string }> }
export const getEngineerTimeEntries = async (params?: { startDate?: string; endDate?: string }) => {
  try {
    const queryParams = new URLSearchParams();
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);
    
    const url = `/api/time-tracking${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await api.get(url);
    return response.data.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Log time entry
// Endpoint: POST /api/time-tracking
// Request: { contractId: string, date: string, hours: number, description: string }
// Response: { success: boolean, timeEntryId: string, message: string }
export const logTimeEntry = async (data: {
  contractId: string;
  date: string;
  hours: number;
  description: string;
}) => {
  try {
    const response = await api.post('/api/time-tracking', data);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get engineer profile
// Endpoint: GET /api/engineers/profile
// Request: {}
// Response: { profile: { id: string, auroraId: string, displayName: string, skills: string[], experience: number, hourlyRate: number, availability: string, bio: string } }
export const getEngineerProfile = async () => {
  try {
    const response = await api.get('/api/engineers/profile');
    return response.data.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Update engineer profile
// Endpoint: PUT /api/engineers/profile
// Request: { skills?: string[], hourlyRate?: number, availability?: string, bio?: string }
// Response: { success: boolean, message: string }
export const updateEngineerProfile = async (data: {
  skills?: string[];
  hourlyRate?: number;
  availability?: string;
  bio?: string;
}) => {
  try {
    const response = await api.put('/api/engineers/profile', data);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get engineer contracts
// Endpoint: GET /api/engineer/contracts
// Request: {}
// Response: { contracts: Array<{ id: string, clientName: string, projectName: string, hourlyRate: number, status: string, startDate: string, description: string }> }
export const getEngineerContracts = async () => {
  try {
    const response = await api.get('/api/engineer/contracts');
    return response.data.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};