import api from './api';

// Description: Create a new payout
// Endpoint: POST /api/payouts
// Request: { engineerId: string, invoiceId: string, amount?: number, payDate: string, paymentMethod?: string }
// Response: { success: boolean, data: object, message: string }
export const createPayout = async (payoutData: {
  engineerId: string;
  invoiceId: string;
  amount?: number;
  payDate: string;
  paymentMethod?: string;
}) => {
  try {
    const response = await api.post('/api/payouts', payoutData);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get all payouts with optional filters
// Endpoint: GET /api/payouts
// Request: { engineerId?: string, invoiceId?: string, status?: string, startDate?: string, endDate?: string }
// Response: { success: boolean, data: { payouts: Array<object> } }
export const getPayouts = async (params?: {
  engineerId?: string;
  invoiceId?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
}) => {
  try {
    const response = await api.get('/api/payouts', { params });
    return response.data.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get payout by ID
// Endpoint: GET /api/payouts/:id
// Request: {}
// Response: { success: boolean, data: object }
export const getPayoutById = async (payoutId: string) => {
  try {
    const response = await api.get(`/api/payouts/${payoutId}`);
    return response.data.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Update a payout
// Endpoint: PUT /api/payouts/:id
// Request: { amount?: number, payDate?: string, status?: string, notes?: string }
// Response: { success: boolean, data: object, message: string }
export const updatePayout = async (payoutId: string, updateData: {
  amount?: number;
  payDate?: string;
  status?: string;
  notes?: string;
}) => {
  try {
    const response = await api.put(`/api/payouts/${payoutId}`, updateData);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Process a payout (make the payment)
// Endpoint: POST /api/payouts/:id/process
// Request: {}
// Response: { success: boolean, data: object, message: string }
export const processPayout = async (payoutId: string) => {
  try {
    const response = await api.post(`/api/payouts/${payoutId}/process`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};