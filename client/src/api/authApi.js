import axiosClient from './axiosClient';

// Base URL path for auth endpoints
const AUTH_URL = '/auth';
const USERS_URL = '/users';

export const authApi = {
  // ─── Auth Routes ────────────────────────────────────────────────────────────
  
  register: async (userData) => {
    const response = await axiosClient.post(`${AUTH_URL}/register`, userData);
    return response.data;
  },

  login: async (credentials) => {
    const response = await axiosClient.post(`${AUTH_URL}/login`, credentials);
    return response.data;
  },

  // ─── User Profile Routes ────────────────────────────────────────────────────
  
  getMe: async () => {
    const response = await axiosClient.get(`${USERS_URL}/me`);
    return response.data;
  },

  updateProfile: async (profileData) => {
    const response = await axiosClient.put(`${USERS_URL}/me`, profileData);
    return response.data;
  },

  changePassword: async (passwordData) => {
    const response = await axiosClient.put(`${USERS_URL}/me/password`, passwordData);
    return response.data;
  },
};
