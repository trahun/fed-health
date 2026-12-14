import { useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useAppDispatch } from '@/shared/hooks/useAppDispatch';
import type { Disease } from '@/shared/types/domain';
import type { PatientFeatures } from '../api/prediction.api';
import { predictionActions, predictRisk, selectPrediction, type PredictionRootState } from './predictionSlice';
import { validateFeatures } from './validation';

export function usePrediction() {
  const dispatch = useAppDispatch();
  const { disease, features, result, request } = useSelector((s: PredictionRootState) => selectPrediction(s));
  const errors = useMemo(() => validateFeatures(features), [features]);

  const change = useCallback((patch: Partial<PatientFeatures>) => { dispatch(predictionActions.featuresChanged(patch)); }, [dispatch]);
  const selectDisease = useCallback((d: Disease) => { dispatch(predictionActions.diseaseChanged(d)); }, [dispatch]);
  const reset = useCallback(() => { dispatch(predictionActions.reset()); }, [dispatch]);
  const submit = useCallback(() => {
    if (Object.keys(errors).length === 0) void dispatch(predictRisk({ disease, features }));
  }, [dispatch, disease, features, errors]);
  return { disease, features, errors, result, request, change, selectDisease, reset, submit };
}
