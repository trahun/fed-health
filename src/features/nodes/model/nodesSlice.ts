import { createEntityAdapter, createSlice } from '@reduxjs/toolkit';
import { failed, idle, pending, succeeded, type RequestState } from '@/shared/lib/request';
import type { HospitalNode } from '../api/nodes.api';
import { fetchNodes, setParticipation } from './thunks';

const adapter = createEntityAdapter<HospitalNode>({ sortComparer: (a, b) => a.name.localeCompare(b.name) });

const slice = createSlice({
  name: 'nodes',
  initialState: adapter.getInitialState({
    request: idle() as RequestState,
    /** Optimistic updates in flight: node id -> previous `participating` value (for rollback). */
    rollback: {} as Record<string, boolean>,
    mutationError: null as string | null,
  }),
  reducers: {
    mutationErrorDismissed(state) { state.mutationError = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNodes.pending, (s) => { if (s.request.status !== 'succeeded') s.request = pending(); })
      .addCase(fetchNodes.fulfilled, (s, a) => {
        // Do not let a poll response overwrite a toggle that is still being confirmed.
        adapter.upsertMany(s, a.payload.filter((n) => !(n.id in s.rollback)));
        s.request = succeeded();
      })
      .addCase(fetchNodes.rejected, (s, a) => { s.request = failed(a.payload ?? a.error.message); })
      // Optimistic toggle: apply immediately, confirm on success, roll back on failure.
      .addCase(setParticipation.pending, (s, a) => {
        const node = s.entities[a.meta.arg.id];
        if (!node) return;
        s.rollback[node.id] = node.participating;
        node.participating = a.meta.arg.participating;
        s.mutationError = null;
      })
      .addCase(setParticipation.fulfilled, (s, a) => {
        delete s.rollback[a.meta.arg.id];
        adapter.upsertOne(s, a.payload);
      })
      .addCase(setParticipation.rejected, (s, a) => {
        const { id } = a.meta.arg;
        const node = s.entities[id];
        if (node && id in s.rollback) node.participating = s.rollback[id];
        delete s.rollback[id];
        s.mutationError = a.payload ?? a.error.message ?? 'Could not update the node';
      });
  },
});

export const nodesActions = slice.actions;
export const nodesReducer = slice.reducer;
export type NodesState = ReturnType<typeof nodesReducer>;
export type NodesRootState = { nodes: NodesState };

const selectors = adapter.getSelectors((s: NodesRootState) => s.nodes);
export const selectAllNodes = selectors.selectAll;
export const selectNodesRequest = (s: NodesRootState) => s.nodes.request;
export const selectNodesMutationError = (s: NodesRootState) => s.nodes.mutationError;
export const selectPendingNodeIds = (s: NodesRootState) => Object.keys(s.nodes.rollback);
