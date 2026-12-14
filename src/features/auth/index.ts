// Public API of the auth feature (model + guards). UI pages are exposed through ./pages.
export { authReducer, authActions, login, updateProfile, type AuthRootState } from './model/authSlice';
export { useAuth, useCurrentUser } from './model/hooks';
export { RequireAuth, RequireRole } from './containers/Guards';
export type { Role, User, Session, AuthApi } from './api/auth.api';
