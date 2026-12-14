import { describe, expect, it } from 'vitest';
import { fetchExperiments, startExperiment } from '@/features/experiments';
import { setParticipation } from '@/features/nodes';
import { settingsActions } from '@/features/settings';
import { createMockServices } from '@/mocks/createMockServices';
import { createAppStore } from './store';

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

function setup() {
  let clock = Date.parse('2026-06-01T10:00:00Z');
  const services = createMockServices({ now: () => clock, roundDurationMs: 1000, network: { latencyMs: [0, 0] } });
  const store = createAppStore(services);
  return { store, advance: (ms: number) => { clock += ms; } };
}

describe('communication between independent features (via app listeners)', () => {
  it('publishes a notification and invalidates the dashboard when an experiment completes', async () => {
    const { store, advance } = setup();
    await store.dispatch(fetchExperiments());
    await store.dispatch(startExperiment('exp-4')); // 20 rounds
    const versionBefore = store.getState().dashboard.version;

    advance(25_000);
    await store.dispatch(fetchExperiments());
    await tick();

    const state = store.getState();
    expect(state.experiments.entities['exp-4']?.status).toBe('completed');
    const titles = Object.values(state.notifications.entities).map((n) => n?.title);
    expect(titles).toContain('Experiment completed');
    expect(state.dashboard.version).toBeGreaterThan(versionBefore);
  });

  it('respects notification preferences from the settings feature', async () => {
    const { store, advance } = setup();
    store.dispatch(settingsActions.notifyChanged({ source: 'experiments', enabled: false }));
    await store.dispatch(fetchExperiments());
    await store.dispatch(startExperiment('exp-4'));
    advance(25_000);
    await store.dispatch(fetchExperiments());
    await tick();
    const titles = Object.values(store.getState().notifications.entities).map((n) => n?.title);
    expect(titles).not.toContain('Experiment completed');
  });

  it('rejects starting a federation without enough online hospitals and keeps the experiment queued', async () => {
    const { store } = setup();
    await store.dispatch(fetchExperiments());
    for (const id of ['n-a', 'n-b', 'n-c', 'n-d']) await store.dispatch(setParticipation({ id, participating: false }));
    const result = await store.dispatch(startExperiment('exp-4'));
    expect(result.meta.requestStatus).toBe('rejected');
    expect(store.getState().experiments.mutation.error).toMatch(/at least two/i);
    expect(store.getState().experiments.entities['exp-4']?.status).toBe('queued');
  });
});
