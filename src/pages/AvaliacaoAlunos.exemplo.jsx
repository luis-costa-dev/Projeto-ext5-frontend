/**
 * Exemplo de componente React com Redux para gerenciar avaliações
 * Este arquivo mostra como integrar o Redux slice com um componente
 */

import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchAllAvaliacoes,
  fetchAvaliacoesByPessoa,
  fetchAvaliacaoById,
  createAvaliacao,
  updateAvaliacao,
  deleteAvaliacao,
  clearAvaliacaoAtual,
  clearError,
} from '../redux/slices/avaliacaoSlice';

/**
 * Componente com exemplo de uso do Redux
 */
export function AvaliacaoAlunos() {
  const dispatch = useDispatch();
  
  // Seletores do Redux
  const { avaliacoes, avaliacaoAtual, loading, error } = useSelector(
    state => state.avaliacao
  );

  // Estados locais
  const [showForm, setShowForm] = useState(false);
  const [showDetalhes, setShowDetalhes] = useState(false);
  const [formData, setFormData] = useState({
    pessoa_id: '',
    data_avaliacao: '',
    tipo: 'inicial',
    professor_responsavel: '',
  });

  // Carregar avaliações ao montar o componente
  useEffect(() => {
    dispatch(fetchAllAvaliacoes());
  }, [dispatch]);

  // Limpar erro quando componente desmontar
  useEffect(() => {
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  // HANDLERS
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmitForm = async (e) => {
    e.preventDefault();
    
    if (!formData.pessoa_id || !formData.data_avaliacao) {
      alert('Preencha os campos obrigatórios!');
      return;
    }

    try {
      await dispatch(createAvaliacao(formData)).unwrap();
      setFormData({
        pessoa_id: '',
        data_avaliacao: '',
        tipo: 'inicial',
        professor_responsavel: '',
      });
      setShowForm(false);
      alert('Avaliação criada com sucesso!');
    } catch (err) {
      alert(`Erro ao criar: ${err}`);
    }
  };

  const handleVerDetalhes = async (id) => {
    try {
      await dispatch(fetchAvaliacaoById(id)).unwrap();
      setShowDetalhes(true);
    } catch (err) {
      alert(`Erro ao carregar: ${err}`);
    }
  };

  const handleEditar = async (id) => {
    // Implementar lógica de edição
    console.log('Editar:', id);
  };

  const handleDeletar = async (id) => {
    if (window.confirm('Deletar esta avaliação?')) {
      try {
        await dispatch(deleteAvaliacao(id)).unwrap();
        alert('Deletado com sucesso!');
      } catch (err) {
        alert(`Erro ao deletar: ${err}`);
      }
    }
  };

  const handleFiltrarPorPessoa = async () => {
    const pessoaId = prompt('Digite o ID da pessoa:');
    if (pessoaId) {
      try {
        await dispatch(fetchAvaliacoesByPessoa(parseInt(pessoaId))).unwrap();
      } catch (err) {
        alert(`Erro ao filtrar: ${err}`);
      }
    }
  };

  const handleFecharDetalhes = () => {
    setShowDetalhes(false);
    dispatch(clearAvaliacaoAtual());
  };

  // RENDER
  return (
    <div className="avaliacao-container">
      <h1>Gerenciar Avaliações</h1>

      {/* Barra de ações */}
      <div className="action-bar">
        <button 
          onClick={() => setShowForm(true)}
          disabled={loading}
          className="btn btn-primary"
        >
          + Nova Avaliação
        </button>
        
        <button 
          onClick={handleFiltrarPorPessoa}
          disabled={loading}
          className="btn btn-secondary"
        >
          🔍 Filtrar por Pessoa
        </button>

        <button 
          onClick={() => dispatch(fetchAllAvaliacoes())}
          disabled={loading}
          className="btn btn-secondary"
        >
          🔄 Recarregar
        </button>
      </div>

      {/* Mensagens */}
      {error && (
        <div className="alert alert-danger">
          ❌ Erro: {error}
          <button onClick={() => dispatch(clearError())}>X</button>
        </div>
      )}

      {loading && <div className="loading">Carregando...</div>}

      {/* Lista de avaliações */}
      <div className="avaliacoes-list">
        <h2>Avaliações ({avaliacoes.length})</h2>
        
        {avaliacoes.length === 0 ? (
          <p className="empty-state">Nenhuma avaliação encontrada</p>
        ) : (
          <div className="cards">
            {avaliacoes.map(avaliacao => (
              <div key={avaliacao.id} className="card">
                <div className="card-header">
                  <h3>Avaliação #{avaliacao.id}</h3>
                  <span className={`badge ${avaliacao.tipo}`}>
                    {avaliacao.tipo}
                  </span>
                </div>

                <div className="card-body">
                  <p><strong>Pessoa:</strong> {avaliacao.pessoa_id}</p>
                  <p><strong>Data:</strong> {avaliacao.data_avaliacao}</p>
                  <p><strong>Professor:</strong> {avaliacao.professor_responsavel || 'N/A'}</p>
                </div>

                <div className="card-footer">
                  <button 
                    onClick={() => handleVerDetalhes(avaliacao.id)}
                    className="btn btn-sm btn-info"
                  >
                    👁️ Ver detalhes
                  </button>
                  <button 
                    onClick={() => handleEditar(avaliacao.id)}
                    className="btn btn-sm btn-warning"
                  >
                    ✏️ Editar
                  </button>
                  <button 
                    onClick={() => handleDeletar(avaliacao.id)}
                    className="btn btn-sm btn-danger"
                  >
                    🗑️ Deletar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* MODAL: Novo formulário */}
      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Nova Avaliação</h2>
            
            <form onSubmit={handleSubmitForm}>
              <div className="form-group">
                <label htmlFor="pessoa_id">ID da Pessoa *</label>
                <input
                  type="number"
                  id="pessoa_id"
                  name="pessoa_id"
                  value={formData.pessoa_id}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="data_avaliacao">Data da Avaliação *</label>
                <input
                  type="date"
                  id="data_avaliacao"
                  name="data_avaliacao"
                  value={formData.data_avaliacao}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="tipo">Tipo</label>
                <select
                  id="tipo"
                  name="tipo"
                  value={formData.tipo}
                  onChange={handleInputChange}
                >
                  <option value="inicial">Inicial</option>
                  <option value="acompanhamento">Acompanhamento</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="professor_responsavel">Professor Responsável</label>
                <input
                  type="text"
                  id="professor_responsavel"
                  name="professor_responsavel"
                  value={formData.professor_responsavel}
                  onChange={handleInputChange}
                />
              </div>

              {/* TODO: Adicionar campos q01 até q46 */}

              <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Salvando...' : 'Salvar'}
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowForm(false)}
                  className="btn btn-secondary"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Ver detalhes */}
      {showDetalhes && avaliacaoAtual && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Detalhes da Avaliação #{avaliacaoAtual.id}</h2>
              <button 
                onClick={handleFecharDetalhes}
                className="btn-close"
              >
                ×
              </button>
            </div>

            <div className="modal-body">
              <p><strong>Pessoa ID:</strong> {avaliacaoAtual.pessoa_id}</p>
              <p><strong>Data:</strong> {avaliacaoAtual.data_avaliacao}</p>
              <p><strong>Tipo:</strong> {avaliacaoAtual.tipo}</p>
              <p><strong>Professor:</strong> {avaliacaoAtual.professor_responsavel}</p>

              <hr />

              <h3>Respostas</h3>
              <div className="respostas-grid">
                {[...Array(46)].map((_, i) => {
                  const qKey = `q${String(i + 1).padStart(2, '0')}`;
                  return (
                    <div key={qKey} className="resposta-item">
                      <strong>{qKey}:</strong> {avaliacaoAtual[qKey] || '-'}
                    </div>
                  );
                })}
              </div>

              <p className="meta">
                <small>
                  Criado em: {new Date(avaliacaoAtual.created_at).toLocaleString()}
                  <br />
                  Atualizado em: {new Date(avaliacaoAtual.updated_at).toLocaleString()}
                </small>
              </p>
            </div>

            <div className="modal-footer">
              <button 
                onClick={handleFecharDetalhes}
                className="btn btn-secondary"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AvaliacaoAlunos;
