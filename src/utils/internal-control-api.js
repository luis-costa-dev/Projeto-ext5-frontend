import axios from 'axios';

const BACKEND_API_BASE = 'http://localhost:3000';

const backendAPI = axios.create({
  baseURL: BACKEND_API_BASE,
  headers: {
    'Content-Type': 'application/json'
  }
});

export const internalControlAPI = {
  getAll: async () => {
    const response = await backendAPI.get('/api/internal-control');
    return response.data;
  },

  getById: async (id) => {
    const response = await backendAPI.get(`/api/internal-control/${id}`);
    return response.data;
  },

  getByAluno: async (aluno) => {
    const response = await backendAPI.get(`/api/internal-control/aluno/${aluno}`);
    return response.data;
  },

  create: async (internalControlData) => {
    const response = await backendAPI.post('/api/internal-control', internalControlData);
    return response.data;
  },

  update: async (id, internalControlData) => {
    const response = await backendAPI.put(`/api/internal-control/${id}`, internalControlData);
    return response.data;
  },

  delete: async (id) => {
    await backendAPI.delete(`/api/internal-control/${id}`);
  }
};

export default internalControlAPI;
