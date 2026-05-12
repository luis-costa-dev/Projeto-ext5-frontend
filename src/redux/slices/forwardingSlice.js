import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import forwardingAPI from '../../utils/forwarding-api';

export const fetchForwarding = createAsyncThunk(
  'forwarding/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await forwardingAPI.getAll();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createForwarding = createAsyncThunk(
  'forwarding/create',
  async (forwardingData, { rejectWithValue }) => {
    try {
      return await forwardingAPI.create(forwardingData);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateForwarding = createAsyncThunk(
  'forwarding/update',
  async ({ id, forwardingData }, { rejectWithValue }) => {
    try {
      return await forwardingAPI.update(id, forwardingData);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteForwarding = createAsyncThunk(
  'forwarding/delete',
  async (id, { rejectWithValue }) => {
    try {
      await forwardingAPI.delete(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  forwarding: [], // legacy name used by some parts
  records: [], // canonical name expected by reports
  currentForwarding: null,
  loading: false,
  error: null,
  statusMessage: '',
};

const forwardingSlice = createSlice({
  name: 'forwarding',
  initialState,
  reducers: {
    setStatusMessage: (state, action) => {
      state.statusMessage = action.payload;
    },
    clearStatusMessage: (state) => {
      state.statusMessage = '';
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchForwarding.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchForwarding.fulfilled, (state, action) => {
        state.loading = false;
        state.forwarding = action.payload;
        state.records = action.payload;
      })
      .addCase(fetchForwarding.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.statusMessage = 'Erro ao buscar dados';
      })
      .addCase(createForwarding.fulfilled, (state, action) => {
        state.forwarding.push(action.payload);
        state.records.push(action.payload);
        state.statusMessage = 'Encaminhamento criado com sucesso!';
      })
      .addCase(updateForwarding.fulfilled, (state, action) => {
        const index = state.forwarding.findIndex((f) => f.id === action.payload.id);
        if (index !== -1) {
          state.forwarding[index] = action.payload;
        }
        const idx2 = state.records.findIndex((f) => f.id === action.payload.id);
        if (idx2 !== -1) {
          state.records[idx2] = action.payload;
        }
        state.statusMessage = 'Encaminhamento atualizado com sucesso!';
      })
      .addCase(deleteForwarding.fulfilled, (state, action) => {
        state.forwarding = state.forwarding.filter((f) => f.id !== action.payload);
        state.records = state.records.filter((f) => f.id !== action.payload);
        state.statusMessage = 'Encaminhamento removido com sucesso!';
      });
  },
});

export const {
  setStatusMessage,
  clearStatusMessage,
  clearError,
} = forwardingSlice.actions;

export default forwardingSlice.reducer;
