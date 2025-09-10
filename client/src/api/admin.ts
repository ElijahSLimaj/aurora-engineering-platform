import api from './api';

// Description: Get admin dashboard data
// Endpoint: GET /api/admin/dashboard
// Request: {}
// Response: { engineers: number, clients: number, activeContracts: number, monthlyRevenue: number, recentActivity: Array<{ id: string, type: string, description: string, timestamp: string }> }
export const getAdminDashboard = async () => {
  try {
    const response = await api.get('/api/admin/dashboard');
    return response.data.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get engineers for admin management
// Endpoint: GET /api/admin/engineers
// Request: { status?: string }
// Response: { engineers: Array<{ id: string, name: string, auroraId: string, email: string, skills: string[], status: string, joinDate: string, totalEarnings: number }> }
export const getEngineersForAdmin = async (params?: { status?: string }) => {
  try {
    const response = await api.get('/api/admin/engineers', { params });
    return response.data.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Approve engineer application
// Endpoint: POST /api/admin/engineers/:id/approve
// Request: {}
// Response: { success: boolean, message: string }
export const approveEngineer = async (engineerId: string) => {
  try {
    const response = await api.post(`/api/admin/engineers/${engineerId}/approve`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Reject engineer application
// Endpoint: POST /api/admin/engineers/:id/reject
// Request: { reason: string }
// Response: { success: boolean, message: string }
export const rejectEngineer = async (engineerId: string, reason: string) => {
  try {
    const response = await api.post(`/api/admin/engineers/${engineerId}/reject`, { reason });
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get clients for admin management
// Endpoint: GET /api/clients
// Request: { search?: string, status?: string }
// Response: { clients: Array<{ id: string, companyName: string, contactName: string, email: string, activeContracts: number, totalSpent: number, joinDate: string, status: string }> }
export const getClientsForAdmin = async (params?: { search?: string; status?: string }) => {
  try {
    const response = await api.get('/api/clients', { params });
    return response.data.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Create a new client
// Endpoint: POST /api/clients
// Request: { companyName: string, contactName: string, email: string, phone?: string, address?: object, notes?: string }
// Response: { success: boolean, data: object, message: string }
export const createClient = async (clientData: {
  companyName: string;
  contactName: string;
  email: string;
  phone?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    country?: string;
  };
  notes?: string;
}) => {
  try {
    const response = await api.post('/api/clients', clientData);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Update an existing client
// Endpoint: PUT /api/clients/:id
// Request: { companyName?: string, contactName?: string, email?: string, phone?: string, address?: object, notes?: string, status?: string }
// Response: { success: boolean, data: object, message: string }
export const updateClient = async (clientId: string, clientData: {
  companyName?: string;
  contactName?: string;
  email?: string;
  phone?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    country?: string;
  };
  notes?: string;
  status?: string;
}) => {
  try {
    const response = await api.put(`/api/clients/${clientId}`, clientData);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Delete a client
// Endpoint: DELETE /api/clients/:id
// Request: {}
// Response: { success: boolean, data: object, message: string }
export const deleteClient = async (clientId: string) => {
  try {
    const response = await api.delete(`/api/clients/${clientId}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get client by ID
// Endpoint: GET /api/clients/:id
// Request: {}
// Response: { success: boolean, data: object }
export const getClientById = async (clientId: string) => {
  try {
    const response = await api.get(`/api/clients/${clientId}`);
    return response.data.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get billing overview
// Endpoint: GET /api/admin/billing
// Request: {}
// Response: { totalRevenue: number, totalPayouts: number, profit: number, invoices: Array<object>, payouts: Array<object> }
export const getBillingOverview = async () => {
  try {
    const response = await api.get('/api/admin/billing');
    return response.data.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};