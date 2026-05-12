import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../../utils/api";

const STORAGE_KEY = "empresas-cadastradas-v1";

const loadState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
    return [];
  } catch (err) {
    console.warn("Failed to load empresas:", err);
    return [];
  }
};

export const fetchEmpresas = createAsyncThunk(
  "empresas/fetch",
  async (_, { rejectWithValue }) => {
    try {
      return await api.get("/empresas", STORAGE_KEY);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createEmpresa = createAsyncThunk(
  "empresas/create",
  async (empresaData, { rejectWithValue }) => {
    try {
      const newEmpresa = {
        ...empresaData,
        id: empresaData.id || Date.now().toString(),
        createdAt: new Date().toISOString(),
      };
      return await api.post("/empresas", newEmpresa, STORAGE_KEY);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateEmpresa = createAsyncThunk(
  "empresas/update",
  async (empresaData, { rejectWithValue }) => {
    try {
      return await api.put(
        `/empresas/${empresaData.id}`,
        empresaData,
        STORAGE_KEY
      );
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteEmpresa = createAsyncThunk(
  "empresas/delete",
  async (empresaId, { rejectWithValue }) => {
    try {
      return await api.delete(`/empresas/${empresaId}`, empresaId, STORAGE_KEY);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  empresas: loadState(),
  loading: false,
  error: null,
  editing: null,
  confirming: null,
  toast: "",
};

const empresasSlice = createSlice({
  name: "empresas",
  initialState,
  reducers: {
    setEditing: (state, action) => {
      state.editing = action.payload;
    },
    clearEditing: (state) => {
      state.editing = null;
    },
    setConfirming: (state, action) => {
      state.confirming = action.payload;
    },
    clearConfirming: (state) => {
      state.confirming = null;
    },
    setToast: (state, action) => {
      state.toast = action.payload;
    },
    clearToast: (state) => {
      state.toast = "";
    },
    addEmpresa: (state, action) => {
      state.empresas = [action.payload, ...state.empresas];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.empresas));
    },
    removeEmpresa: (state, action) => {
      state.empresas = state.empresas.filter((e) => e.id !== action.payload);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.empresas));
    },
    saveEmpresa: (state, action) => {
      const empresa = action.payload;
      if (!empresa.nome_fantasia) {
        state.toast = "Nome fantasia é obrigatório";
        return;
      }
      const exists = state.empresas.some((e) => e.id === empresa.id);
      if (exists) {
        const idx = state.empresas.findIndex((e) => e.id === empresa.id);
        state.empresas[idx] = empresa;
        state.toast = "Empresa atualizada com sucesso!";
      } else {
        state.empresas = [empresa, ...state.empresas];
        state.toast = "Empresa cadastrada com sucesso!";
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.empresas));
      state.editing = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchEmpresas.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEmpresas.fulfilled, (state, action) => {
        state.loading = false;
        state.empresas = action.payload;
      })
      .addCase(fetchEmpresas.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.empresas = loadState();
      })

      .addCase(createEmpresa.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createEmpresa.fulfilled, (state, action) => {
        state.loading = false;
        state.empresas = [action.payload, ...state.empresas];
        state.toast = "Empresa cadastrada com sucesso!";
        state.editing = null;
      })
      .addCase(createEmpresa.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.toast = "Erro ao cadastrar empresa";
      })

      .addCase(updateEmpresa.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateEmpresa.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.empresas.findIndex(
          (e) => e.id === action.payload.id
        );
        if (index !== -1) state.empresas[index] = action.payload;
        state.toast = "Empresa atualizada com sucesso!";
        state.editing = null;
      })
      .addCase(updateEmpresa.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.toast = "Erro ao atualizar empresa";
      })

      .addCase(deleteEmpresa.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteEmpresa.fulfilled, (state, action) => {
        state.loading = false;
        state.empresas = state.empresas.filter((e) => e.id !== action.payload);
        state.toast = "Empresa removida com sucesso!";
        state.confirming = null;
      })
      .addCase(deleteEmpresa.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.toast = "Erro ao remover empresa";
      });
  },
});

export const {
  setEditing,
  clearEditing,
  setConfirming,
  clearConfirming,
  setToast,
  clearToast,
  addEmpresa,
  removeEmpresa,
  saveEmpresa,
} = empresasSlice.actions;

export default empresasSlice.reducer;
