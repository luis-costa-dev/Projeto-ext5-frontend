import axios from 'axios';

const BACKEND_API_BASE = 'http://localhost:3000';

const backendAPI = axios.create({
  baseURL: BACKEND_API_BASE,
  headers: {
    'Content-Type': 'application/json'
  }
});

export const forwardingAPI = {
  getAll: async () => {
    const response = await backendAPI.get('/api/forwarding');
    return response.data;
  },

  getById: async (id) => {
    const response = await backendAPI.get(`/api/forwarding/${id}`);
    return response.data;
  },

  getByAluno: async (aluno) => {
    const response = await backendAPI.get(`/api/forwarding/aluno/${aluno}`);
    return response.data;
  },

  create: async (forwardingData) => {
    const response = await backendAPI.post('/api/forwarding', forwardingData);
    return response.data;
  },

  update: async (id, forwardingData) => {
    const response = await backendAPI.put(`/api/forwarding/${id}`, forwardingData);
    return response.data;
  },

  delete: async (id) => {
    await backendAPI.delete(`/api/forwarding/${id}`);
  }
};

export default forwardingAPI;
