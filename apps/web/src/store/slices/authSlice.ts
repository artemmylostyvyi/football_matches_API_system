import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { ApiSuccessResponse, AuthResponse, SafeUser, UserRole } from '@football/shared';
import { apiFetch, getStoredToken, setStoredToken } from '@/lib/api';

export interface AuthState {
  user: SafeUser | null;
  token: string | null;
  loading: boolean;
  initialized: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  token: null,
  loading: false,
  initialized: false,
  error: null,
};

export const loginUser = createAsyncThunk(
  'auth/login',
  async (credentials: { email: string; password: string }) => {
    const res = await apiFetch<ApiSuccessResponse<AuthResponse>>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
      token: null,
    });
    setStoredToken(res.data.token);
    return res.data;
  },
);

export const registerUser = createAsyncThunk(
  'auth/register',
  async (payload: { email: string; password: string; role?: UserRole }) => {
    const res = await apiFetch<ApiSuccessResponse<AuthResponse>>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
      token: null,
    });
    setStoredToken(res.data.token);
    return res.data;
  },
);

export const restoreSession = createAsyncThunk('auth/restoreSession', async () => {
  const token = getStoredToken();
  if (!token) return null;
  try {
    const res = await apiFetch<ApiSuccessResponse<SafeUser>>('/auth/me', { token });
    return { user: res.data, token };
  } catch {
    setStoredToken(null);
    return null;
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
      state.error = null;
      setStoredToken(null);
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.initialized = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? 'Помилка авторизації';
      })
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.initialized = true;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? 'Помилка реєстрації';
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.initialized = true;
        if (action.payload) {
          state.user = action.payload.user;
          state.token = action.payload.token;
        }
      })
      .addCase(restoreSession.rejected, (state) => {
        state.initialized = true;
      });
  },
});

export const { logout, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
