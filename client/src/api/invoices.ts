import api from './api';

// Description: Create a new invoice
// Endpoint: POST /api/invoices
// Request: { clientId: string, contractId: string, amount: number, description: string, dueDate: string, timeEntries?: string[] }
// Response: { success: boolean, data: object, message: string }
export const createInvoice = async (invoiceData: {
  clientId: string;
  contractId: string;
  amount: number;
  description: string;
  dueDate: string;
  timeEntries?: string[];
}) => {
  try {
    const response = await api.post('/api/invoices', invoiceData);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get all invoices with optional filters
// Endpoint: GET /api/invoices
// Request: { clientId?: string, contractId?: string, status?: string, startDate?: string, endDate?: string }
// Response: { success: boolean, data: { invoices: Array<object> } }
export const getInvoices = async (params?: {
  clientId?: string;
  contractId?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
}) => {
  try {
    const response = await api.get('/api/invoices', { params });
    return response.data.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get invoice by ID
// Endpoint: GET /api/invoices/:id
// Request: {}
// Response: { success: boolean, data: object }
export const getInvoiceById = async (invoiceId: string) => {
  try {
    const response = await api.get(`/api/invoices/${invoiceId}`);
    return response.data.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Update an invoice
// Endpoint: PUT /api/invoices/:id
// Request: { amount?: number, description?: string, dueDate?: string, status?: string }
// Response: { success: boolean, data: object, message: string }
export const updateInvoice = async (invoiceId: string, updateData: {
  amount?: number;
  description?: string;
  dueDate?: string;
  status?: string;
}) => {
  try {
    const response = await api.put(`/api/invoices/${invoiceId}`, updateData);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Delete an invoice
// Endpoint: DELETE /api/invoices/:id
// Request: {}
// Response: { success: boolean, message: string }
export const deleteInvoice = async (invoiceId: string) => {
  try {
    const response = await api.delete(`/api/invoices/${invoiceId}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Mark invoice as paid
// Endpoint: POST /api/invoices/:id/mark-paid
// Request: { paidDate?: string }
// Response: { success: boolean, data: object, message: string }
export const markInvoiceAsPaid = async (invoiceId: string, paidDate?: string) => {
  try {
    const response = await api.post(`/api/invoices/${invoiceId}/mark-paid`, { paidDate });
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};