import { describe, expect, it } from 'vitest';
import type { HospitalNode } from '../api/nodes.api';
import { nodesReducer } from './nodesSlice';
import { fetchNodes, setParticipation } from './thunks';

const node: HospitalNode = { id: 'n1', name: 'Hospital A', city: 'Astana', samples: 100, positiveRate: 0.2, status: 'online', lastSeen: '2026-01-01T00:00:00Z', participating: true, epsilonSpent: 1, epsilonBudget: 8 };
const arg = { id: 'n1', participating: false };

describe('nodes reducer (optimistic update)', () => {
  const loaded = nodesReducer(undefined, fetchNodes.fulfilled([node], 'r0'));

  it('applies the toggle immediately', () => {
    const state = nodesReducer(loaded, setParticipation.pending('r1', arg));
    expect(state.entities.n1?.participating).toBe(false);
    expect(state.rollback).toEqual({ n1: true });
  });

  it('rolls back and reports the error when the server rejects the change', () => {
    let state = nodesReducer(loaded, setParticipation.pending('r1', arg));
    state = nodesReducer(state, setParticipation.rejected(null, 'r1', arg, 'Offline'));
    expect(state.entities.n1?.participating).toBe(true);
    expect(state.mutationError).toBe('Offline');
    expect(state.rollback).toEqual({});
  });

  it('does not let a poll overwrite a toggle that is still pending', () => {
    let state = nodesReducer(loaded, setParticipation.pending('r1', arg));
    state = nodesReducer(state, fetchNodes.fulfilled([node], 'r2'));
    expect(state.entities.n1?.participating).toBe(false);
  });
});
