import { useCallback, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useAppDispatch } from '@/shared/hooks/useAppDispatch';
import type { Disease } from '@/shared/types/domain';
import { dashboardActions, fetchSummary, selectDashboard, type DashboardRootState } from './dashboardSlice';

export function useDashboard() {
  const dispatch = useAppDispatch();
  const { disease, summary, request, version } = useSelector((s: DashboardRootState) => selectDashboard(s));

  // Re-fetch when the disease changes or when another feature invalidated the cached summary.
  useEffect(() => { void dispatch(fetchSummary(disease)); }, [dispatch, disease, version]);

  const reload = useCallback(() => { void dispatch(fetchSummary(disease)); }, [dispatch, disease]);
  const selectDisease = useCallback((d: Disease) => { dispatch(dashboardActions.diseaseChanged(d)); }, [dispatch]);
  return { disease, summary, request, hasData: summary !== null && summary.disease === disease, reload, selectDisease };
}
