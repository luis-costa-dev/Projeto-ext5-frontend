import axios from 'axios';

const API_BASE = 'http://localhost:3000/api';
let serverAvailable = true;

// Criando uma instância do axios com configurações padrão
const axiosInstance = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json'
  }
});

const checkServer = async () => {
  try {
    const response = await axiosInstance.head('/users');
    serverAvailable = response.status >= 200 && response.status < 300;
    return serverAvailable;
  } catch {
    serverAvailable = false;
    return false;
  }
};

// Fazer requisição com fallback para localStorage
const api = {
  // GET - Buscar dados
  get: async (endpoint, storageKey = null) => {
    try {
      const response = await axiosInstance.get(endpoint);
      const data = response.data;
      
      // Salvar no localStorage como backup
      if (storageKey) {
        localStorage.setItem(storageKey, JSON.stringify(data));
      }
      
      return data;
    } catch (error) {
      console.warn(`API offline, usando localStorage para ${endpoint}`);
      
      // Fallback para localStorage
      if (storageKey) {
        const localData = localStorage.getItem(storageKey);
        if (localData) return JSON.parse(localData);
      }
      
      throw error;
    }
  },

  // POST - Criar novo registro
  post: async (endpoint, data, storageKey = null) => {
    try {
      const response = await axiosInstance.post(endpoint, data);
      const result = response.data;
      
      // Atualizar localStorage
      if (storageKey) {
        const existing = JSON.parse(localStorage.getItem(storageKey) || '[]');
        localStorage.setItem(storageKey, JSON.stringify([result, ...existing]));
      }
      
      return result;
    } catch (error) {
      console.warn(`API offline, salvando apenas no localStorage`);
      
      // Fallback: salvar apenas localmente
      if (storageKey) {
        const newData = { ...data, id: data.id || Date.now().toString() };
        const existing = JSON.parse(localStorage.getItem(storageKey) || '[]');
        localStorage.setItem(storageKey, JSON.stringify([newData, ...existing]));
        return newData;
      }
      
      throw error;
    }
  },

  // PUT - Atualizar registro completo
  put: async (endpoint, data, storageKey = null) => {
    try {
      const response = await axiosInstance.put(endpoint, data);
      const result = response.data;
      
      // Atualizar localStorage
      if (storageKey) {
        const existing = JSON.parse(localStorage.getItem(storageKey) || '[]');
        const updated = existing.map(item => 
          item.id === data.id ? result : item
        );
        localStorage.setItem(storageKey, JSON.stringify(updated));
      }
      
      return result;
    } catch (error) {
      console.warn(`API offline, atualizando apenas no localStorage`);
      
      // Fallback: atualizar apenas localmente
      if (storageKey) {
        const existing = JSON.parse(localStorage.getItem(storageKey) || '[]');
        const updated = existing.map(item => 
          item.id === data.id ? data : item
        );
        localStorage.setItem(storageKey, JSON.stringify(updated));
        return data;
      }
      
      throw error;
    }
  },

  // PATCH - Atualizar registro parcial
  patch: async (endpoint, data, storageKey = null) => {
    try {
      const response = await axiosInstance.patch(endpoint, data);
      const result = response.data;
      
      // Atualizar localStorage
      if (storageKey) {
        const existing = JSON.parse(localStorage.getItem(storageKey) || '[]');
        const updated = existing.map(item => 
          item.id === result.id ? { ...item, ...result } : item
        );
        localStorage.setItem(storageKey, JSON.stringify(updated));
      }
      
      return result;
    } catch (error) {
      console.warn(`API offline, atualizando apenas no localStorage`);
      
      // Fallback: atualizar apenas localmente
      if (storageKey && data.id) {
        const existing = JSON.parse(localStorage.getItem(storageKey) || '[]');
        const updated = existing.map(item => 
          item.id === data.id ? { ...item, ...data } : item
        );
        localStorage.setItem(storageKey, JSON.stringify(updated));
        return data;
      }
      
      throw error;
    }
  },

  // DELETE - Remover registro
  delete: async (endpoint, id, storageKey = null) => {
    try {
      await axiosInstance.delete(endpoint);
      
      // Remover do localStorage
      if (storageKey) {
        const existing = JSON.parse(localStorage.getItem(storageKey) || '[]');
        const filtered = existing.filter(item => item.id !== id);
        localStorage.setItem(storageKey, JSON.stringify(filtered));
      }
      
      return id;
    } catch (error) {
      console.warn(`API offline, removendo apenas do localStorage`);
      
      // Fallback: remover apenas localmente
      if (storageKey) {
        const existing = JSON.parse(localStorage.getItem(storageKey) || '[]');
        const filtered = existing.filter(item => item.id !== id);
        localStorage.setItem(storageKey, JSON.stringify(filtered));
        return id;
      }
      
      throw error;
    }
  },
};

export { api, checkServer, API_BASE };