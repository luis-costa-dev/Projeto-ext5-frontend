import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../../utils/api";

const STORAGE_KEY = "auth-state-v1";

// Load initial state from localStorage
const loadState = () => {
  try {
    const serializedState = localStorage.getItem(STORAGE_KEY);
    if (serializedState === null) {
      return {
        user: null,
        isAuthenticated: false,
        loading: false,
        error: null,
        token: null,
      };
    }
    return JSON.parse(serializedState);
  } catch {
    return {
      user: null,
      isAuthenticated: false,
      loading: false,
      error: null,
      token: null,
    };
  }
};

// Save state to localStorage
const saveState = (state) => {
  try {
    const serializedState = JSON.stringify(state);
    localStorage.setItem(STORAGE_KEY, serializedState);
  } catch (err) {
    console.warn("Failed to save auth state:", err);
  }
};

// Async thunks
export const login = createAsyncThunk(
  "auth/login",
  async ({ email, password }, { rejectWithValue }) => {
    try {
      // Normalizar email para lowercase para comparação
      const normalizedEmail = email.toLowerCase().trim();

      // Tentar buscar do servidor primeiro
      let users = [];
      let serverAvailable = false;

      try {
        const response = await fetch(
          `http://localhost:3000/api/users?email=${encodeURIComponent(normalizedEmail)}`,
        );
        if (response.ok) {
          users = await response.json();
          serverAvailable = true;
        } else {
          throw new Error("Server not available");
        }
      } catch (serverError) {
        // Servidor não disponível, usar localStorage
        console.warn("Servidor não disponível, usando localStorage");
        const localUsers = JSON.parse(localStorage.getItem("users-v1") || "[]");
        users = localUsers;
      }

      // Se não encontrou no servidor, tentar também no db.json via localStorage como backup
      if (users.length === 0 && !serverAvailable) {
        // Tentar carregar do db.json simulado (para desenvolvimento)
        try {
          const dbResponse = await fetch("/db.json");
          if (dbResponse.ok) {
            const dbData = await dbResponse.json();
            if (dbData.users && dbData.users.length > 0) {
              users = dbData.users;
              // Salvar no localStorage para uso futuro
              localStorage.setItem("users-v1", JSON.stringify(dbData.users));
            }
          }
        } catch (dbError) {
          console.warn("Não foi possível carregar db.json");
          // Se ainda não encontrou, verificar se há dados no localStorage
          const localUsers = JSON.parse(
            localStorage.getItem("users-v1") || "[]",
          );
          if (localUsers.length > 0) {
            users = localUsers;
          }
        }
      }

      // Buscar usuário por email (case-insensitive)
      const user = users.find(
        (u) => u.email && u.email.toLowerCase().trim() === normalizedEmail,
      );

      if (!user) {
        return rejectWithValue("Email ou senha inválidos");
      }

      // Verificar senha
      if (user.password !== password) {
        return rejectWithValue("Email ou senha inválidos");
      }

      // Verificar aprovação pelo administrador (se o campo existir)
      if (user.hasOwnProperty("approved") && user.approved === false) {
        return rejectWithValue("Aguardando aprovação do administrador");
      }

      // Salvar no localStorage como backup se não estava lá
      if (!serverAvailable && user) {
        const localUsers = JSON.parse(localStorage.getItem("users-v1") || "[]");
        const userExists = localUsers.find((u) => u.id === user.id);
        if (!userExists) {
          localUsers.push(user);
          localStorage.setItem("users-v1", JSON.stringify(localUsers));
        }
      }

      return {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role || "user",
        },
        token: `fake-jwt-${user.id}-${Date.now()}`,
      };
    } catch (error) {
      return rejectWithValue(
        error.message || "Erro ao fazer login. Tente novamente.",
      );
    }
  },
);

export const register = createAsyncThunk(
  "auth/register",
  async ({ email, name, password }, { rejectWithValue }) => {
    try {
      // Verificar se usuário já existe (verifica backend usando endpoint específico)
      const checkResponse = await fetch(
        `http://localhost:3000/api/users/email/${encodeURIComponent(email)}`,
      );

      // Se backend retornar 200 -> usuário existe
      if (checkResponse.ok) {
        throw new Error("Email já cadastrado");
      }

      // Se backend retornar 404 -> usuário não existe e podemos prosseguir
      // Para outros códigos (500, etc.) vamos prosseguir para o fallback de criação

      // Criar novo usuário via backend real (irá ficar pending/approved=false)
      const newUser = {
        id: Date.now().toString(),
        name,
        email,
        password,
        role: "user",
        createdAt: new Date().toISOString(),
      };

      try {
        const response = await fetch("http://localhost:3000/api/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newUser),
        });

        if (!response.ok) {
          // Fallback para localStorage
          const localUsers = JSON.parse(
            localStorage.getItem("users-v1") || "[]",
          );
          localUsers.push(newUser);
          localStorage.setItem("users-v1", JSON.stringify(localUsers));

          return {
            user: {
              id: newUser.id,
              name: newUser.name,
              email: newUser.email,
              role: newUser.role,
            },
            token: `fake-jwt-${newUser.id}-${Date.now()}`,
          };
        }

        const createdUser = await response.json();

        // Do not auto-authenticate; account requires admin approval
        return {
          user: {
            id: createdUser.id,
            name: createdUser.name,
            email: createdUser.email,
            role: createdUser.role,
            approved: createdUser.approved,
          },
          token: null,
        };
      } catch (err) {
        // network fallback
        const localUsers = JSON.parse(localStorage.getItem("users-v1") || "[]");
        localUsers.push(newUser);
        localStorage.setItem("users-v1", JSON.stringify(localUsers));
        return {
          user: {
            id: newUser.id,
            name: newUser.name,
            email: newUser.email,
            role: newUser.role,
          },
          token: `fake-jwt-${newUser.id}-${Date.now()}`,
        };
      }
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const requestReset = createAsyncThunk(
  "auth/requestReset",
  async ({ email }, { rejectWithValue }) => {
    try {
      const response = await fetch(
        "http://localhost:3000/api/users/request-reset",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        },
      );

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || "Erro ao solicitar código");
      }

      const data = await response.json();
      return data; // { success: true, code? }
    } catch (error) {
      return rejectWithValue(error.message || "Erro ao solicitar código");
    }
  },
);

export const resetPassword = createAsyncThunk(
  "auth/resetPassword",
  async ({ email, code, newPassword }, { rejectWithValue }) => {
    try {
      const response = await fetch(
        "http://localhost:3000/api/users/reset-password",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, code, newPassword }),
        },
      );

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || "Erro ao atualizar senha");
      }

      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

const initialState = loadState();

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.token = null;
      state.error = null;
      saveState(state);
    },
    clearError: (state) => {
      state.error = null;
    },
    setUser: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = true;
      saveState(state);
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.token = action.payload.token;
        saveState(state);
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Register
      .addCase(register.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.loading = false;
        // Account created but requires admin approval — do not authenticate automatically
        state.isAuthenticated = false;
        state.user = action.payload.user;
        state.token = null;
        saveState(state);
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Reset Password
      .addCase(resetPassword.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(resetPassword.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { logout, clearError, setUser } = authSlice.actions;
export default authSlice.reducer;
