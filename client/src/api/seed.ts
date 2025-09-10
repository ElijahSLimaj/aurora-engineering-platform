import api from './api';

// Description: Seed initial admin user
// Endpoint: POST /api/seed/admin
// Request: {}
// Response: { success: boolean, message: string, created: boolean, data?: { email: string, name: string, role: string } }
export const seedAdmin = async () => {
  try {
    const response = await api.post('/api/seed/admin');
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Seed test data
// Endpoint: POST /api/seed/test-data
// Request: {}
// Response: { success: boolean, message: string, results: { users: number, engineers: number, clients: number, admins: number } }
export const seedTestData = async () => {
  try {
    const response = await api.post('/api/seed/test-data');
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};