import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { createApiThunkFactory } from '@/shared/lib/asyncThunk';
import { failed, idle, pending, succeeded, type RequestState } from '@/shared/lib/request';
import type { Disease } from '@/shared/types/domain';
import type { PatientFeatures, PredictionResult, PredictionServices } from '../api/prediction.api';

const createApiThunk = createApiThunkFactory<PredictionServices>();
export const predictRisk = createApiThunk<PredictionResult, { disease: Disease; features: PatientFeatures }>(
  'prediction/predict',
  (request, { prediction }) => prediction.predict(request),
);

export const DEFAULT_FEATURES: PatientFeatures = { age: 54, bmi: 29, systolicBp: 138, glucose: 112, cholesterol: 205, smoker: false, familyHistory: false };

const slice = createSlice({
  name: 'prediction',
  initialState: { disease: 'diabetes' as Disease, features: DEFAULT_FEATURES, result: null as PredictionResult | null, request: idle() as RequestState },
  reducers: {
    diseaseChanged(state, action: PayloadAction<Disease>) { state.disease = action.payload; state.result = null; state.request = idle(); },
    featuresChanged(state, action: PayloadAction<Partial<PatientFeatures>>) { Object.assign(state.features, action.payload); },
    reset: (state) => { state.features = DEFAULT_FEATURES; state.result = null; state.request = idle(); },
  },
  extraReducers: (builder) => {
    builder
      .addCase(predictRisk.pending, (s) => { s.request = pending(); })
      .addCase(predictRisk.fulfilled, (s, a) => { s.result = a.payload; s.request = succeeded(); })
      .addCase(predictRisk.rejected, (s, a) => { s.request = failed(a.payload ?? a.error.message); });
  },
});

export const predictionActions = slice.actions;
export const predictionReducer = slice.reducer;
export type PredictionRootState = { prediction: ReturnType<typeof predictionReducer> };
export const selectPrediction = (s: PredictionRootState) => s.prediction;
