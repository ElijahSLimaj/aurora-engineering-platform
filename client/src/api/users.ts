import api from './api';

// Description: Create a new user with role
// Endpoint: POST /api/users
// Request: { email: string, password: string, name?: string, role?: 'client' | 'engineer' | 'admin' }
// Response: { success: boolean, data: { _id: string, email: string, name: string, role: string, createdAt: string, lastLoginAt: string, isActive: boolean } }
export const createUser = async (userData: { 
  email: string; 
  password: string; 
  name?: string; 
  role?: 'client' | 'engineer' | 'admin' 
}) => {
  try {
    const response = await api.post('/api/users', userData);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get user by ID
// Endpoint: GET /api/users/:id
// Request: {}
// Response: { success: boolean, data: { _id: string, email: string, name: string, role: string, createdAt: string, lastLoginAt: string, isActive: boolean } }
export const getUserById = async (userId: string) => {
  try {
    const response = await api.get(`/api/users/${userId}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get all users
// Endpoint: GET /api/users
// Request: {}
// Response: { success: boolean, data: Array<{ _id: string, email: string, name: string, role: string, createdAt: string, lastLoginAt: string, isActive: boolean }> }
export const getAllUsers = async () => {
  try {
    const response = await api.get('/api/users');
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};