import axios from "axios";

const BACKEND_API_BASE = "http://localhost:3000";

const backendAPI = axios.create({
  baseURL: BACKEND_API_BASE,
  headers: {
    "Content-Type": "application/json",
  },
});

export const pessoasAPI = {
  getAll: async () => {
    const response = await backendAPI.get("/pessoas");
    return response.data;
  },

  getById: async (id) => {
    const response = await backendAPI.get(`/pessoas/${id}`);
    return response.data;
  },

  create: async (pessoaData) => {
    const response = await backendAPI.post("/pessoas", pessoaData);
    return response.data;
  },

  update: async (id, pessoaData) => {
    const response = await backendAPI.put(`/pessoas/${id}`, pessoaData);
    return response.data;
  },

  delete: async (id) => {
    await backendAPI.delete(`/pessoas/${id}`);
  },
};

export default pessoasAPI;
