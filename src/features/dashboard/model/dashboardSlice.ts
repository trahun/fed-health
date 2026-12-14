import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { createApiThunkFactory } from '@/shared/lib/asyncThunk';
import { failed, idle, pending, succeeded, type RequestState } from '@/shared/lib/request';
import type { Disease } from '@/shared/types/domain';
import type { AnalyticsSummary, DashboardServices } from '../api/dashboard.api';

const createApiThunk = createApiThunkFactory<DashboardServices>();
export const fetchSummary = createApiThunk<AnalyticsSummary, Disease>('dashboard/fetchSummary', (disease, { dashboard }) => dashboard.getSummary(disease));

const slice = createSlice({
  name: 'dashboard',
  initialState: {
    disease: 'diabetes' as Disease,
    summary: null as AnalyticsSummary | null,
    request: idle() as RequestState,
    /** Bumped by other features (via app listeners) to ask the dashboard to refresh. */
    version: 0,
  },
  reducers: {
    diseaseChanged(state, action: PayloadAction<Disease>) { state.disease = action.payload; },
    invalidated(state) { state.version += 1; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSummary.pending, (s) => { if (!s.summary) s.request = pending(); })
      .addCase(fetchSummary.fulfilled, (s, a) => {
        // Ignore a late response for a disease the user has already switched away from.
        if (a.payload.disease === s.disease) { s.summary = a.payload; s.request = succeeded(); }
      })
      .addCase(fetchSummary.rejected, (s, a) => { s.request = failed(a.payload ?? a.error.message); });
  },
});

export const dashboardActions = slice.actions;
export const dashboardReducer = slice.reducer;
export type DashboardState = ReturnType<typeof dashboardReducer>;
export type DashboardRootState = { dashboard: DashboardState };

export const selectDashboard = (s: DashboardRootState) => s.dashboard;
