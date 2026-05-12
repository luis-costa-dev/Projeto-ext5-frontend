import axios from 'axios';

// URL do backend NestJS
const BACKEND_API_BASE = 'http://localhost:3000';

// Criar instância do axios para o backend
const backendAPI = axios.create({
  baseURL: BACKEND_API_BASE,
  headers: {
    'Content-Type': 'application/json'
  }
});

/**
 * Serviço de Avaliações
 * Responsável por fazer requisições à API de avaliações do backend NestJS
 */
export const avaliacoesAPI = {
  /**
   * Listar todas as avaliações ou filtrar por pessoa_id
   * @param {number} [pessoa_id] - ID opcional para filtrar por pessoa
   * @returns {Promise<Array>} Array de avaliações
   */
  getAll: async (pessoa_id = null) => {
    try {
      let endpoint = '/api/avaliacoes';
      if (pessoa_id) {
        endpoint += `?pessoa_id=${pessoa_id}`;
      }
      const response = await backendAPI.get(endpoint);
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar avaliações:', error);
      throw error;
    }
  },

  /**
   * Obter uma avaliação específica pelo ID
   * @param {number} id - ID da avaliação
   * @returns {Promise<Object>} Detalhes da avaliação
   */
  getById: async (id) => {
    try {
      const response = await backendAPI.get(`/api/avaliacoes/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Erro ao buscar avaliação ${id}:`, error);
      throw error;
    }
  },

  /**
   * Listar avaliações de uma pessoa específica
   * @param {number} pessoa_id - ID da pessoa
   * @returns {Promise<Array>} Array de avaliações da pessoa
   */
  getByPessoaId: async (pessoa_id) => {
    try {
      const response = await backendAPI.get(`/api/avaliacoes?pessoa_id=${pessoa_id}`);
      return response.data;
    } catch (error) {
      console.error(`Erro ao buscar avaliações da pessoa ${pessoa_id}:`, error);
      throw error;
    }
  },

  /**
   * Criar uma nova avaliação
   * @param {Object} avaliacaoData - Dados da avaliação
   * @returns {Promise<Object>} Avaliação criada com ID
   */
  create: async (avaliacaoData) => {
    try {
      const response = await backendAPI.post('/api/avaliacoes', avaliacaoData);
      return response.data;
    } catch (error) {
      console.error('Erro ao criar avaliação:', error);
      throw error;
    }
  },

  /**
   * Atualizar uma avaliação existente
   * @param {number} id - ID da avaliação
   * @param {Object} avaliacaoData - Dados a atualizar
   * @returns {Promise<Object>} Avaliação atualizada
   */
  update: async (id, avaliacaoData) => {
    try {
      const response = await backendAPI.put(`/api/avaliacoes/${id}`, avaliacaoData);
      return response.data;
    } catch (error) {
      console.error(`Erro ao atualizar avaliação ${id}:`, error);
      throw error;
    }
  },

  /**
   * Deletar uma avaliação
   * @param {number} id - ID da avaliação
   * @returns {Promise<void>}
   */
  delete: async (id) => {
    try {
      await backendAPI.delete(`/api/avaliacoes/${id}`);
    } catch (error) {
      console.error(`Erro ao deletar avaliação ${id}:`, error);
      throw error;
    }
  }
};

export default avaliacoesAPI;
