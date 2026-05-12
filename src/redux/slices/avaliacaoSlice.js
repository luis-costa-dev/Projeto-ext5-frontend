import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import avaliacoesAPI from '../../utils/avaliacoes-api';

/**
 * Thunks assincronos para as operações com avaliacoes
 */
export const fetchAllAvaliacoes = createAsyncThunk(
  'avaliacoes/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await avaliacoesAPI.getAll();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchAvaliacoesByPessoa = createAsyncThunk(
  'avaliacoes/fetchByPessoa',
  async (pessoaId, { rejectWithValue }) => {
    try {
      return await avaliacoesAPI.getByPessoaId(pessoaId);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchAvaliacaoById = createAsyncThunk(
  'avaliacoes/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      return await avaliacoesAPI.getById(id);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createAvaliacao = createAsyncThunk(
  'avaliacoes/create',
  async (data, { rejectWithValue }) => {
    try {
      return await avaliacoesAPI.create(data);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateAvaliacao = createAsyncThunk(
  'avaliacoes/update',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      return await avaliacoesAPI.update(id, data);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteAvaliacao = createAsyncThunk(
  'avaliacoes/delete',
  async (id, { rejectWithValue }) => {
    try {
      await avaliacoesAPI.delete(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

/**
 * Estado inicial do slice
 */
const initialState = {
  // Lista de avaliações
  avaliacoes: [],
  
  // Avaliação individual (quando abre detalhes)
  avaliacaoAtual: null,
  
  // Estados de carregamento
  loading: false,
  loadingDetalhes: false,
  
  // Erro
  error: null,
  
  // Filtros
  filtros: {
    pessoa_id: null,
  }
};

/**
 * Slice de avaliacoes
 */
const avaliacoesSlice = createSlice({
  name: 'avaliacoes',
  initialState,
  
  // Reducers síncronos
  reducers: {
    setFiltros: (state, action) => {
      state.filtros = action.payload;
    },
    
    clearAvaliacaoAtual: (state) => {
      state.avaliacaoAtual = null;
    },
    
    clearError: (state) => {
      state.error = null;
    },
  },
  
  // Extra reducers para thunks
  extraReducers: (builder) => {
    // Fetch All Avaliacoes
    builder
      .addCase(fetchAllAvaliacoes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllAvaliacoes.fulfilled, (state, action) => {
        state.loading = false;
        state.avaliacoes = action.payload;
      })
      .addCase(fetchAllAvaliacoes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Fetch Avaliacoes By Pessoa
    builder
      .addCase(fetchAvaliacoesByPessoa.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAvaliacoesByPessoa.fulfilled, (state, action) => {
        state.loading = false;
        state.avaliacoes = action.payload;
        state.filtros.pessoa_id = action.meta.arg;
      })
      .addCase(fetchAvaliacoesByPessoa.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Fetch Avaliacao By ID
    builder
      .addCase(fetchAvaliacaoById.pending, (state) => {
        state.loadingDetalhes = true;
        state.error = null;
      })
      .addCase(fetchAvaliacaoById.fulfilled, (state, action) => {
        state.loadingDetalhes = false;
        state.avaliacaoAtual = action.payload;
      })
      .addCase(fetchAvaliacaoById.rejected, (state, action) => {
        state.loadingDetalhes = false;
        state.error = action.payload;
      });

    // Create Avaliacao
    builder
      .addCase(createAvaliacao.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createAvaliacao.fulfilled, (state, action) => {
        state.loading = false;
        state.avaliacoes.unshift(action.payload);
      })
      .addCase(createAvaliacao.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Update Avaliacao
    builder
      .addCase(updateAvaliacao.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateAvaliacao.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.avaliacoes.findIndex(a => a.id === action.payload.id);
        if (index !== -1) {
          state.avaliacoes[index] = action.payload;
        }
        if (state.avaliacaoAtual?.id === action.payload.id) {
          state.avaliacaoAtual = action.payload;
        }
      })
      .addCase(updateAvaliacao.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Delete Avaliacao
    builder
      .addCase(deleteAvaliacao.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteAvaliacao.fulfilled, (state, action) => {
        state.loading = false;
        state.avaliacoes = state.avaliacoes.filter(a => a.id !== action.payload);
        if (state.avaliacaoAtual?.id === action.payload) {
          state.avaliacaoAtual = null;
        }
      })
      .addCase(deleteAvaliacao.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const {
  setFiltros,
  clearAvaliacaoAtual,
  clearError,
} = avaliacoesSlice.actions;

export default avaliacoesSlice.reducer;
