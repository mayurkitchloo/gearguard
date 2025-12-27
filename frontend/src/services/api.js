import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Equipment APIs
export const equipmentAPI = {
  getAll: (params) => api.get('/equipment', { params }),
  getById: (id) => api.get(`/equipment/${id}`),
  create: (data) => api.post('/equipment', data),
  update: (id, data) => api.put(`/equipment/${id}`, data),
  delete: (id) => api.delete(`/equipment/${id}`)
};

// Maintenance Request APIs
export const maintenanceRequestAPI = {
  getAll: (params) => api.get('/maintenance-requests', { params }),
  getById: (id) => api.get(`/maintenance-requests/${id}`),
  create: (data) => api.post('/maintenance-requests', data),
  updateStatus: (id, status, durationHours) =>
    api.patch(`/maintenance-requests/${id}/status`, { status, durationHours }),
  assignTechnician: (id, technicianId) =>
    api.patch(`/maintenance-requests/${id}/assign`, { technicianId }),
  getPreventive: (startDate, endDate) =>
    api.get('/maintenance-requests/preventive', {
      params: { startDate, endDate }
    }),
  autoFillFromEquipment: (equipmentId) =>
    api.get(`/maintenance-requests/auto-fill/${equipmentId}`)
};

// Team APIs
export const teamAPI = {
  getAll: () => api.get('/teams'),
  getById: (id) => api.get(`/teams/${id}`),
  create: (data) => api.post('/teams', data),
  update: (id, data) => api.put(`/teams/${id}`, data),
  delete: (id) => api.delete(`/teams/${id}`),
  assignUser: (teamId, userId) =>
    api.post(`/teams/${teamId}/assign-user`, { userId }),
  removeUser: (userId) => api.delete(`/teams/user/${userId}`)
};

export default api;

