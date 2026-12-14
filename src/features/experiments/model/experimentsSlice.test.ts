import { describe, expect, it } from 'vitest';
import type { Experiment } from '../api/experiments.api';
import { experimentsReducer, selectAllExperiments, selectHasRunningExperiment } from './experimentsSlice';
import { fetchExperiments } from './thunks';
import { validateNewExperiment } from './validation';

const make = (over: Partial<Experiment>): Experiment => ({
  id: 'e1', name: 'Test', disease: 'diabetes', algorithm: 'fedavg', rounds: 10, clientsPerRound: 3, localEpochs: 2,
  differentialPrivacy: false, status: 'queued', currentRound: 0, metrics: [], createdAt: '2026-01-01T00:00:00Z', startedAt: null, ...over,
});

const initial = experimentsReducer(undefined, { type: 'init' });
const root = (s: typeof initial) => ({ experiments: s });

describe('experiments reducer', () => {
  it('goes through loading -> succeeded and stores entities', () => {
    let state = experimentsReducer(initial, fetchExperiments.pending('r1'));
    expect(state.request.status).toBe('loading');
    state = experimentsReducer(state, fetchExperiments.fulfilled([make({})], 'r1'));
    expect(state.request.status).toBe('succeeded');
    expect(selectAllExperiments(root(state))).toHaveLength(1);
  });

  it('records the error message when loading fails', () => {
    const state = experimentsReducer(initial, fetchExperiments.rejected(null, 'r1', undefined, 'Boom'));
    expect(state.request).toEqual({ status: 'failed', error: 'Boom' });
  });

  it('keeps stale data visible: refresh does not flip back to loading', () => {
    let state = experimentsReducer(initial, fetchExperiments.fulfilled([make({})], 'r1'));
    state = experimentsReducer(state, fetchExperiments.pending('r2'));
    expect(state.request.status).toBe('succeeded');
  });

  it('never moves an experiment backwards (stale poll responses are ignored)', () => {
    let state = experimentsReducer(initial, fetchExperiments.fulfilled([make({ status: 'running', currentRound: 4 })], 'r1'));
    state = experimentsReducer(state, fetchExperiments.fulfilled([make({ status: 'queued', currentRound: 0 })], 'r2'));
    expect(state.entities.e1?.status).toBe('running');
    expect(selectHasRunningExperiment(root(state))).toBe(true);
  });
});

describe('experiment validation', () => {
  const valid = { name: 'Diabetes FedAvg', disease: 'diabetes', algorithm: 'fedavg', rounds: 10, clientsPerRound: 3, localEpochs: 2, differentialPrivacy: false } as const;

  it('accepts a valid configuration', () => {
    expect(validateNewExperiment(valid)).toEqual({});
  });

  it('reports every invalid field', () => {
    const errors = validateNewExperiment({ ...valid, name: 'ab', rounds: 0, clientsPerRound: 1, localEpochs: 2.5 });
    expect(Object.keys(errors).sort()).toEqual(['clientsPerRound', 'localEpochs', 'name', 'rounds']);
  });
});
