import { configureStore, createListenerMiddleware } from '@reduxjs/toolkit';
import { authActions } from '@/features/auth';
import { settingsActions } from '@/features/settings';
import { registerListeners, type AppStartListening } from './listeners';
import { loadSession, loadSettings } from './persistence';
import { rootReducer } from './rootReducer';
import type { AppServices } from './services';

/**
 * Store factory. `services` is injected twice: as the thunk "extra argument" (data access for
 * async thunks) and into the listener middleware (cross-feature reactions). Tests pass fake services.
 */
export function createAppStore(services: AppServices) {
  const listener = createListenerMiddleware({ extra: services });
  const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefault) => getDefault({ thunk: { extraArgument: services } }).prepend(listener.middleware),
  });
  registerListeners(listener.startListening as AppStartListening);

  const session = loadSession();
  if (session) store.dispatch(authActions.sessionRestored(session));
  const settings = loadSettings();
  if (settings) store.dispatch(settingsActions.hydrated(settings));
  return store;
}

export type AppStore = ReturnType<typeof createAppStore>;
export type AppDispatch = AppStore['dispatch'];
