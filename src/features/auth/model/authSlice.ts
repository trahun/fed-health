import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { createApiThunkFactory } from '@/shared/lib/asyncThunk';
import { failed, idle, pending, succeeded, type RequestState } from '@/shared/lib/request';
import type { ProfilePatch, Session, User, AuthServices } from '../api/auth.api';

const createApiThunk = createApiThunkFactory<AuthServices>();

export const login = createApiThunk<Session, { email: string; password: string }>(
  'auth/login',
  ({ email, password }, { auth }) => auth.login(email, password),
);

export const updateProfile = createApiThunk<User, { userId: string; patch: ProfilePatch }>(
  'auth/updateProfile',
  ({ userId, patch }, { auth }) => auth.updateProfile(userId, patch),
);

interface AuthState {
  user: User | null;
  token: string | null;
  login: RequestState;
  profile: RequestState;
}

const initialState: AuthState = { user: null, token: null, login: idle(), profile: idle() };

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loggedOut: () => initialState,
    sessionRestored(state, action: PayloadAction<Session>) {
      state.user = action.payload.user;
      state.token = action.payload.token;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (s) => { s.login = pending(); })
      .addCase(login.fulfilled, (s, a) => { s.user = a.payload.user; s.token = a.payload.token; s.login = succeeded(); })
      .addCase(login.rejected, (s, a) => { s.login = failed(a.payload ?? a.error.message); })
      .addCase(updateProfile.pending, (s) => { s.profile = pending(); })
      .addCase(updateProfile.fulfilled, (s, a) => { s.user = a.payload; s.profile = succeeded(); })
      .addCase(updateProfile.rejected, (s, a) => { s.profile = failed(a.payload ?? a.error.message); });
  },
});

export const authActions = authSlice.actions;
export const authReducer = authSlice.reducer;
export type AuthRootState = { auth: ReturnType<typeof authReducer> };

export const selectUser = (s: AuthRootState) => s.auth.user;
export const selectIsAuthenticated = (s: AuthRootState) => s.auth.user !== null;
export const selectLoginRequest = (s: AuthRootState) => s.auth.login;
export const selectProfileRequest = (s: AuthRootState) => s.auth.profile;
