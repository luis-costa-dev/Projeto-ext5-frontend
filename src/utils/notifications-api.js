import axios from 'axios';

const BACKEND_API_BASE = 'http://localhost:3000';

const backendAPI = axios.create({
  baseURL: BACKEND_API_BASE,
  headers: {
    'Content-Type': 'application/json'
  }
});

export const notificationsAPI = {
  getAll: async () => {
    const response = await backendAPI.get('/api/notifications');
    return response.data;
  },

  getUnread: async () => {
    const response = await backendAPI.get('/api/notifications/unread');
    return response.data;
  },

  getById: async (id) => {
    const response = await backendAPI.get(`/api/notifications/${id}`);
    return response.data;
  },

  create: async (notificationData) => {
    const response = await backendAPI.post('/api/notifications', notificationData);
    return response.data;
  },

  update: async (id, notificationData) => {
    const response = await backendAPI.put(`/api/notifications/${id}`, notificationData);
    return response.data;
  },

  markAsRead: async (id) => {
    const response = await backendAPI.put(`/api/notifications/${id}/read`);
    return response.data;
  },

  delete: async (id) => {
    await backendAPI.delete(`/api/notifications/${id}`);
  }
};

export default notificationsAPI;
