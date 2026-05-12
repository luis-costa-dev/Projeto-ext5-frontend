/**
 * Exemplo de uso do serviço de Avaliações
 * Este arquivo mostra como integrar as chamadas à API de avaliações no frontend
 */

import avaliacoesAPI from '../utils/avaliacoes-api';

// ====== EXEMPLO 1: Listar todas as avaliações ======
export const listarTodasAvaliacoes = async () => {
  try {
    const avaliacoes = await avaliacoesAPI.getAll();
    console.log('Todas as avaliações:', avaliacoes);
    return avaliacoes;
  } catch (error) {
    console.error('Erro ao listar avaliações:', error);
  }
};

// ====== EXEMPLO 2: Listar avaliações de uma pessoa específica ======
export const listarAvaliacoesPessoa = async (pessoaId) => {
  try {
    const avaliacoes = await avaliacoesAPI.getByPessoaId(pessoaId);
    console.log(`Avaliações da pessoa ${pessoaId}:`, avaliacoes);
    return avaliacoes;
  } catch (error) {
    console.error(`Erro ao listar avaliações da pessoa ${pessoaId}:`, error);
  }
};

// ====== EXEMPLO 3: Obter detalhes de uma avaliação ======
export const obterDetalhesAvaliacao = async (avaliacaoId) => {
  try {
    const avaliacao = await avaliacoesAPI.getById(avaliacaoId);
    console.log('Detalhes da avaliação:', avaliacao);
    return avaliacao;
  } catch (error) {
    console.error(`Erro ao obter avaliação ${avaliacaoId}:`, error);
  }
};

// ====== EXEMPLO 4: Criar uma nova avaliação ======
export const criarAvaliacao = async (dados) => {
  try {
    // Dados exemplo:
    const exemplar = {
      pessoa_id: 1,
      data_avaliacao: '2024-01-15',
      tipo: 'inicial', // ou 'acompanhamento'
      professor_responsavel: 'Prof. João Silva',
      q01: 'Sim',
      q02: 'Não',
      q03: 'Sim',
      // ... resto das respostas q04 até q46
    };

    const novaAvaliacao = await avaliacoesAPI.create(dados);
    console.log('Avaliação criada:', novaAvaliacao);
    return novaAvaliacao;
  } catch (error) {
    console.error('Erro ao criar avaliação:', error);
  }
};

// ====== EXEMPLO 5: Atualizar uma avaliação ======
export const atualizarAvaliacao = async (avaliacaoId, dados) => {
  try {
    const avaliacaoAtualizada = await avaliacoesAPI.update(avaliacaoId, dados);
    console.log('Avaliação atualizada:', avaliacaoAtualizada);
    return avaliacaoAtualizada;
  } catch (error) {
    console.error(`Erro ao atualizar avaliação ${avaliacaoId}:`, error);
  }
};

// ====== EXEMPLO 6: Deletar uma avaliação ======
export const deletarAvaliacao = async (avaliacaoId) => {
  try {
    await avaliacoesAPI.delete(avaliacaoId);
    console.log(`Avaliação ${avaliacaoId} deletada com sucesso`);
  } catch (error) {
    console.error(`Erro ao deletar avaliação ${avaliacaoId}:`, error);
  }
};

// ====== EXEMPLO DE USO EM UM COMPONENTE REACT ======
/*
import { useState, useEffect } from 'react';
import avaliacoesAPI from '../utils/avaliacoes-api';

export function AvaliacoesPage() {
  const [avaliacoes, setAvaliacoes] = useState([]);
  const [loading, setLoading] = useState(false);

  // Listar todas as avaliações ao carregar o componente
  useEffect(() => {
    carregarAvaliacoes();
  }, []);

  const carregarAvaliacoes = async () => {
    setLoading(true);
    try {
      const dados = await avaliacoesAPI.getAll();
      setAvaliacoes(dados);
    } catch (error) {
      console.error('Erro ao carregar:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (formData) => {
    try {
      const novaAvaliacao = await avaliacoesAPI.create(formData);
      setAvaliacoes([novaAvaliacao, ...avaliacoes]);
      // Limpar formulário ou fechar modal
    } catch (error) {
      console.error('Erro ao salvar:', error);
    }
  };

  if (loading) return <div>Carregando...</div>;

  return (
    <div>
      <h1>Avaliações</h1>
      {avaliacoes.map(avaliacao => (
        <div key={avaliacao.id}>
          <h3>Avaliação #{avaliacao.id}</h3>
          <p>Pessoa: {avaliacao.pessoa_id}</p>
          <p>Data: {avaliacao.data_avaliacao}</p>
          <p>Tipo: {avaliacao.tipo}</p>
        </div>
      ))}
    </div>
  );
}
*/
