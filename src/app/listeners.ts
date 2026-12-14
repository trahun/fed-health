import { isAnyOf, type Dispatch, type ListenerEffectAPI, type TypedStartListening } from '@reduxjs/toolkit';
import { authActions, login, updateProfile } from '@/features/auth';
import { dashboardActions } from '@/features/dashboard';
import { fetchExperiments, startExperiment } from '@/features/experiments';
import { setParticipation } from '@/features/nodes';
import { notificationsActions, type NewNotification } from '@/features/notifications';
import { settingsActions } from '@/features/settings';
import { clearSession, saveSession, saveSettings } from './persistence';
import type { RootState } from './rootReducer';
import type { AppServices } from './services';

export type AppStartListening = TypedStartListening<RootState, Dispatch, AppServices>;
type Api = ListenerEffectAPI<RootState, Dispatch, AppServices>;

const SIMULATED_FAILURE_RATE = 0.33;

/** Publishes a notification unless the user switched that category off in Settings. */
function notify(api: Api, source: 'experiments' | 'nodes', n: Omit<NewNotification, 'source'>) {
  if (!api.getState().settings.notify[source]) return;
  api.dispatch(notificationsActions.pushed({ ...n, source }));
}

/**
 * Cross-feature communication lives here, in the app layer. Features never import each other:
 * they only emit actions, and these listeners translate one feature's events into another's actions.
 * That keeps modules independently developable while still letting them react to each other.
 */
export function registerListeners(startListening: AppStartListening) {
  // experiments -> notifications + dashboard: a running experiment finished.
  startListening({
    actionCreator: fetchExperiments.fulfilled,
    effect: (action, api) => {
      const before = api.getOriginalState().experiments.entities;
      action.payload.forEach((exp) => {
        if (before[exp.id]?.status === 'running' && exp.status === 'completed') {
          const last = exp.metrics.at(-1);
          notify(api, 'experiments', {
            title: 'Experiment completed',
            message: `${exp.name} finished ${exp.rounds} rounds${last ? ` with AUC ${last.auc.toFixed(3)}` : ''}.`,
            level: 'success',
          });
          api.dispatch(dashboardActions.invalidated());
        }
      });
    },
  });

  startListening({
    actionCreator: startExperiment.fulfilled,
    effect: (action, api) => {
      notify(api, 'experiments', { title: 'Training started', message: `${action.payload.name} is now running across the federation.`, level: 'info' });
      api.dispatch(dashboardActions.invalidated());
    },
  });

  // nodes -> notifications + dashboard
  startListening({
    actionCreator: setParticipation.fulfilled,
    effect: (action, api) => {
      const node = action.payload;
      notify(api, 'nodes', {
        title: node.participating ? 'Hospital joined the federation' : 'Hospital left the federation',
        message: `${node.name} (${node.city}) ${node.participating ? 'will take part in the next rounds' : 'is excluded from aggregation'}.`,
        level: node.participating ? 'info' : 'warning',
      });
      api.dispatch(dashboardActions.invalidated());
    },
  });

  startListening({
    actionCreator: setParticipation.rejected,
    effect: (action, api) => {
      notify(api, 'nodes', { title: 'Participation change failed', message: action.payload ?? 'The request failed.', level: 'error' });
    },
  });

  // settings -> persistence and mock-backend behaviour
  startListening({
    matcher: isAnyOf(settingsActions.themeChanged, settingsActions.notifyChanged, settingsActions.simulateFailuresChanged),
    effect: (_action, api) => saveSettings(api.getState().settings),
  });

  startListening({
    matcher: isAnyOf(settingsActions.simulateFailuresChanged, settingsActions.hydrated),
    effect: (_action, api) => api.extra.devtools.setFailureRate(api.getState().settings.simulateFailures ? SIMULATED_FAILURE_RATE : 0),
  });

  // auth -> session persistence
  startListening({
    matcher: isAnyOf(login.fulfilled, updateProfile.fulfilled),
    effect: (_action, api) => {
      const { user, token } = api.getState().auth;
      if (user && token) saveSession({ user, token });
    },
  });

  startListening({ actionCreator: authActions.loggedOut, effect: () => clearSession() });
}
