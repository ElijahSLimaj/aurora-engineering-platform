import api from './api';

// Description: Get financial overview
// Endpoint: GET /api/financial-overview/overview
// Request: {}
// Response: { success: boolean, data: { totalRevenue: number, totalPayouts: number, profit: number, invoiceStats: object, payoutStats: object, invoices: Array<object>, payouts: Array<object> } }
export const getFinancialOverview = async () => {
  try {
    const response = await api.get('/api/financial-overview/overview');
    return response.data.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get monthly financial summary
// Endpoint: GET /api/financial-overview/monthly/:year
// Request: {}
// Response: { success: boolean, data: { year: number, monthlySummary: Array<object> } }
export const getMonthlyFinancialSummary = async (year?: number) => {
  try {
    const url = year ? `/api/financial-overview/monthly/${year}` : '/api/financial-overview/monthly';
    const response = await api.get(url);
    return response.data.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get client financial summary
// Endpoint: GET /api/financial-overview/client/:clientId
// Request: {}
// Response: { success: boolean, data: { clientId: string, totalInvoiced: number, totalPaid: number, totalPending: number, totalOverdue: number, invoiceCount: number, invoices: Array<object> } }
export const getClientFinancialSummary = async (clientId: string) => {
  try {
    const response = await api.get(`/api/financial-overview/client/${clientId}`);
    return response.data.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get engineer financial summary
// Endpoint: GET /api/financial-overview/engineer/:engineerId
// Request: {}
// Response: { success: boolean, data: { engineerId: string, totalEarnings: number, pendingPayouts: number, payoutCount: number, payouts: Array<object> } }
export const getEngineerFinancialSummary = async (engineerId: string) => {
  try {
    const response = await api.get(`/api/financial-overview/engineer/${engineerId}`);
    return response.data.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};