import { useCallback, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useAppDispatch } from '@/shared/hooks/useAppDispatch';
import { usePolling } from '@/shared/hooks/usePolling';
import type { NewExperimentInput } from '../api/experiments.api';
import {
  selectAllExperiments, selectExperimentById, selectExperimentsMutation, selectExperimentsRequest, selectHasRunningExperiment,
  experimentsActions, type ExperimentsRootState,
} from './experimentsSlice';
import { createExperiment, fetchExperiments, startExperiment } from './thunks';

const POLL_MS = 1500;

/** Loads experiments on mount and keeps polling while at least one of them is running. */
export function useExperimentsSync() {
  const dispatch = useAppDispatch();
  const request = useSelector((s: ExperimentsRootState) => selectExperimentsRequest(s));
  const hasRunning = useSelector((s: ExperimentsRootState) => selectHasRunningExperiment(s));
  const hasData = useSelector((s: ExperimentsRootState) => selectAllExperiments(s).length > 0);
  const reload = useCallback(() => { void dispatch(fetchExperiments()); }, [dispatch]);

  useEffect(() => { reload(); }, [reload]);
  usePolling(reload, POLL_MS, hasRunning);
  return { request, hasData, reload };
}

export function useExperimentsList() {
  const dispatch = useAppDispatch();
  const sync = useExperimentsSync();
  const experiments = useSelector((s: ExperimentsRootState) => selectAllExperiments(s));
  const mutation = useSelector((s: ExperimentsRootState) => selectExperimentsMutation(s));

  const create = useCallback(
    async (input: NewExperimentInput) => (await dispatch(createExperiment(input))).meta.requestStatus === 'fulfilled',
    [dispatch],
  );
  const start = useCallback((id: string) => { void dispatch(startExperiment(id)); }, [dispatch]);
  const dismissMutation = useCallback(() => { dispatch(experimentsActions.mutationDismissed()); }, [dispatch]);
  return { ...sync, experiments, mutation, create, start, dismissMutation };
}

export function useExperiment(id: string | undefined) {
  const sync = useExperimentsSync();
  const experiment = useSelector((s: ExperimentsRootState) => (id ? selectExperimentById(s, id) : undefined));
  return { ...sync, experiment };
}
