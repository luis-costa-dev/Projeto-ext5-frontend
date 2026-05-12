import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import internalControlAPI from '../../utils/internal-control-api';

export const fetchInternalControl = createAsyncThunk(
  'internalControl/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await internalControlAPI.getAll();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createInternalControl = createAsyncThunk(
  'internalControl/create',
  async (internalControlData, { rejectWithValue }) => {
    try {
      return await internalControlAPI.create(internalControlData);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateInternalControl = createAsyncThunk(
  'internalControl/update',
  async ({ id, internalControlData }, { rejectWithValue }) => {
    try {
      return await internalControlAPI.update(id, internalControlData);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteInternalControl = createAsyncThunk(
  'internalControl/delete',
  async (id, { rejectWithValue }) => {
    try {
      await internalControlAPI.delete(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  internalControl: [],
  currentInternalControl: null,
  loading: false,
  error: null,
  statusMessage: '',
};

const internalControlSlice = createSlice({
  name: 'internalControl',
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
      .addCase(fetchInternalControl.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchInternalControl.fulfilled, (state, action) => {
        state.loading = false;
        state.internalControl = action.payload;
      })
      .addCase(fetchInternalControl.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.statusMessage = 'Erro ao buscar dados';
      })
      .addCase(createInternalControl.fulfilled, (state, action) => {
        state.internalControl.push(action.payload);
        state.statusMessage = 'Controle interno criado com sucesso!';
      })
      .addCase(updateInternalControl.fulfilled, (state, action) => {
        const index = state.internalControl.findIndex((ic) => ic.id === action.payload.id);
        if (index !== -1) {
          state.internalControl[index] = action.payload;
        }
        state.statusMessage = 'Controle interno atualizado com sucesso!';
      })
      .addCase(deleteInternalControl.fulfilled, (state, action) => {
        state.internalControl = state.internalControl.filter((ic) => ic.id !== action.payload);
        state.statusMessage = 'Controle interno removido com sucesso!';
      });
  },
});

export const {
  setStatusMessage,
  clearStatusMessage,
  clearError,
} = internalControlSlice.actions;

export default internalControlSlice.reducer;
