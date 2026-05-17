import axios from "axios";

const BACKEND_API_BASE = "http://localhost:3000";

const backendAPI = axios.create({
  baseURL: BACKEND_API_BASE,
  headers: {
    "Content-Type": "application/json",
  },
});

export const usersAPI = {
  getAll: async () => {
    const response = await backendAPI.get("/api/users");
    return response.data;
  },

  getById: async (id) => {
    const response = await backendAPI.get(`/api/users/${id}`);
    return response.data;
  },

  getByEmail: async (email) => {
    const response = await backendAPI.get(`/api/users/email/${email}`);
    return response.data;
  },

  create: async (userData) => {
    const response = await backendAPI.post("/api/users", userData);
    return response.data;
  },

  update: async (id, userData) => {
    const response = await backendAPI.put(`/api/users/${id}`, userData);
    return response.data;
  },

  getPending: async () => {
    const response = await backendAPI.get("/api/users/pending");
    return response.data;
  },

  approve: async (id) => {
    const response = await backendAPI.put(`/api/users/${id}/approve`);
    return response.data;
  },

  delete: async (id) => {
    await backendAPI.delete(`/api/users/${id}`);
  },
};

export default usersAPI;
