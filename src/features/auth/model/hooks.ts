import { useCallback } from 'react';
import { useSelector } from 'react-redux';
import { useAppDispatch } from '@/shared/hooks/useAppDispatch';
import type { ProfilePatch } from '../api/auth.api';
import { authActions, login, selectIsAuthenticated, selectLoginRequest, selectProfileRequest, selectUser, updateProfile, type AuthRootState } from './authSlice';

export const useCurrentUser = () => useSelector((s: AuthRootState) => selectUser(s));

/** Use-case hook: everything a screen needs to sign in/out, without knowing about Redux. */
export function useAuth() {
  const dispatch = useAppDispatch();
  const user = useSelector((s: AuthRootState) => selectUser(s));
  const isAuthenticated = useSelector((s: AuthRootState) => selectIsAuthenticated(s));
  const loginRequest = useSelector((s: AuthRootState) => selectLoginRequest(s));
  const profileRequest = useSelector((s: AuthRootState) => selectProfileRequest(s));

  const signIn = useCallback((email: string, password: string) => dispatch(login({ email, password })), [dispatch]);
  const signOut = useCallback(() => dispatch(authActions.loggedOut()), [dispatch]);
  const saveProfile = useCallback(
    (patch: ProfilePatch) => (user ? dispatch(updateProfile({ userId: user.id, patch })) : undefined),
    [dispatch, user],
  );
  return { user, isAuthenticated, loginRequest, profileRequest, signIn, signOut, saveProfile };
}
