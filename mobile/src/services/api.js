// src/services/api.js
import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const BASE_URL = 'https://medcare-backend-production.up.railway.app/api';

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ── Interceptor: gắn JWT vào mỗi request ─────────────────────────────────────
apiClient.interceptors.request.use(
  async config => {
    try {
      const token =
        await SecureStore.getItemAsync(
          'token'
        );

      console.log("TOKEN SEND:", token);

      if (token) {
        config.headers = {
          ...config.headers,
          Authorization: `Bearer ${token}`,
        };
      }

      return config;
    } catch (error) {
      return config;
    }
  },
  error => Promise.reject(error)
);

// ── Interceptor: log lỗi, KHÔNG tự xoá token ─────────────────────────────────
// (Việc xử lý 401 để logout sẽ do AuthContext quyết định, không phải interceptor)
apiClient.interceptors.response.use(
  response => response,
  error => {
    console.log(
      "API ERROR:",
      error.response?.status,
      error.config?.url
    );

    return Promise.reject(error);
  }
);

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authAPI = {
  verifyOTP: (phone, otp) =>
    apiClient.post('/auth/verify-otp', { phone, otp }),

  sendOTP: (phone) =>
    apiClient.post('/auth/send-otp', { phone }),

  logout: () =>
    apiClient.post('/auth/logout'),
};

// ── User / Profile ────────────────────────────────────────────────────────────
export const userAPI = {
  getProfile: () =>
    apiClient.get('/user/profile'),

  updateProfile: (data) =>
    apiClient.put('/user/profile', data),

  getEmergencyCard: () =>
    apiClient.get('/user/emergency-card'),

  updateEmergencyCard: (data) =>
    apiClient.put('/user/emergency-card', data),
};

// ── Family ────────────────────────────────────────────────────────────────────
export const familyAPI = {
  getMembers: () =>
    apiClient.get('/family/members'),

  addMember: (data) =>
    apiClient.post('/family/members', data),

  updateMember: (id, data) =>
    apiClient.put(`/family/members/${id}`, data),

  deleteMember: (id) =>
    apiClient.delete(`/family/members/${id}`),
};

// ── Reminders ─────────────────────────────────────────────────────────────────
export const reminderAPI = {
  getAll: () =>
    apiClient.get('/reminders'),

  create: (data) =>
    apiClient.post('/reminders', data),

  update: (id, data) =>
    apiClient.put(`/reminders/${id}`, data),

  delete: (id) =>
    apiClient.delete(`/reminders/${id}`),
};

// ── Medicine Cabinet ──────────────────────────────────────────────────────────
export const medicineAPI = {
  getAll: () =>
    apiClient.get('/medicines'),

  getByBarcode: (barcode) =>
    apiClient.get(`/medicines/barcode/${barcode}`),

  add: (data) =>
    apiClient.post('/medicines', data),

  update: (id, data) =>
    apiClient.put(`/medicines/${id}`, data),

  delete: (id) =>
    apiClient.delete(`/medicines/${id}`),

  updateQuantity: (id, quantity) =>
    apiClient.patch(`/medicines/${id}/quantity`, { quantity }),
};

// ── Emergency Card (public) ───────────────────────────────────────────────────
export const emergencyAPI = {
  getByToken: (qrCode) =>
    apiClient.get(`/emergency-card/${qrCode}`),
};

export default apiClient;