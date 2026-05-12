import axios from 'axios';

const BACKEND_API_BASE = 'http://localhost:3000';

const backendAPI = axios.create({
  baseURL: BACKEND_API_BASE,
  headers: {
    'Content-Type': 'application/json'
  }
});

export const reportsAPI = {
  getGeneralReport: async () => {
    const response = await backendAPI.get('/api/reports/general');
    return response.data;
  },

  getEvaluationStats: async () => {
    const response = await backendAPI.get('/api/reports/evaluations');
    return response.data;
  },

  getForwardingReport: async () => {
    const response = await backendAPI.get('/api/reports/forwarding');
    return response.data;
  },

  getStudentReport: async (studentName) => {
    const response = await backendAPI.get(`/api/reports/student/${studentName}`);
    return response.data;
  }
};

export default reportsAPI;
