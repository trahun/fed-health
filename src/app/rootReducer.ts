import { combineReducers, type UnknownAction } from '@reduxjs/toolkit';
import { authActions, authReducer } from '@/features/auth';
import { dashboardReducer } from '@/features/dashboard';
import { experimentsReducer } from '@/features/experiments';
import { nodesReducer } from '@/features/nodes';
import { notificationsReducer } from '@/features/notifications';
import { predictionReducer } from '@/features/prediction';
import { settingsReducer } from '@/features/settings';

const combined = combineReducers({
  auth: authReducer,
  dashboard: dashboardReducer,
  experiments: experimentsReducer,
  nodes: nodesReducer,
  prediction: predictionReducer,
  notifications: notificationsReducer,
  settings: settingsReducer,
});

export type RootState = ReturnType<typeof combined>;

/** On sign-out everything except the device-level settings is discarded (no patient data left in memory). */
export const rootReducer = (state: RootState | undefined, action: UnknownAction): RootState =>
  authActions.loggedOut.match(action) ? combined({ settings: state?.settings } as RootState, action) : combined(state, action);
