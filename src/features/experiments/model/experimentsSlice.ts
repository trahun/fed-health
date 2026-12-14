import { createEntityAdapter, createSelector, createSlice } from '@reduxjs/toolkit';
import { failed, idle, pending, succeeded, type RequestState } from '@/shared/lib/request';
import type { Experiment, ExperimentStatus } from '../api/experiments.api';
import { createExperiment, fetchExperiments, startExperiment } from './thunks';

const adapter = createEntityAdapter<Experiment>({ sortComparer: (a, b) => b.createdAt.localeCompare(a.createdAt) });

const RANK: Record<ExperimentStatus, number> = { queued: 0, running: 1, completed: 2 };

/**
 * Monotonic merge: an experiment's lifecycle only moves forward. A slow, stale poll response
 * therefore cannot overwrite a newer "running" or "completed" state, which keeps updates predictable.
 */
export const shouldApply = (prev: Experiment | undefined, next: Experiment) =>
  !prev || (RANK[next.status] >= RANK[prev.status] && next.currentRound >= prev.currentRound);

const slice = createSlice({
  name: 'experiments',
  initialState: adapter.getInitialState({ request: idle() as RequestState, mutation: idle() as RequestState }),
  reducers: {
    mutationDismissed(state) { state.mutation = idle(); },
  },
  extraReducers: (builder) => {
    builder
      // Only show the blocking spinner on the very first load (stale-while-revalidate afterwards).
      .addCase(fetchExperiments.pending, (s) => { if (s.request.status !== 'succeeded') s.request = pending(); })
      .addCase(fetchExperiments.fulfilled, (s, a) => {
        adapter.upsertMany(s, a.payload.filter((e) => shouldApply(s.entities[e.id], e)));
        s.request = succeeded();
      })
      .addCase(fetchExperiments.rejected, (s, a) => { s.request = failed(a.payload ?? a.error.message); })
      .addCase(createExperiment.pending, (s) => { s.mutation = pending(); })
      .addCase(createExperiment.fulfilled, (s, a) => { adapter.addOne(s, a.payload); s.mutation = succeeded(); })
      .addCase(createExperiment.rejected, (s, a) => { s.mutation = failed(a.payload ?? a.error.message); })
      .addCase(startExperiment.pending, (s) => { s.mutation = pending(); })
      .addCase(startExperiment.fulfilled, (s, a) => { adapter.upsertOne(s, a.payload); s.mutation = succeeded(); })
      .addCase(startExperiment.rejected, (s, a) => { s.mutation = failed(a.payload ?? a.error.message); });
  },
});

export const experimentsActions = slice.actions;
export const experimentsReducer = slice.reducer;
export type ExperimentsState = ReturnType<typeof experimentsReducer>;
export type ExperimentsRootState = { experiments: ExperimentsState };

const selectors = adapter.getSelectors((s: ExperimentsRootState) => s.experiments);
export const selectAllExperiments = selectors.selectAll;
export const selectExperimentById = selectors.selectById;
export const selectExperimentsRequest = (s: ExperimentsRootState) => s.experiments.request;
export const selectExperimentsMutation = (s: ExperimentsRootState) => s.experiments.mutation;
export const selectHasRunningExperiment = createSelector(selectAllExperiments, (list) => list.some((e) => e.status === 'running'));
