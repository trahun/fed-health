import type { Disease } from '@/shared/types/domain';

export interface PatientFeatures {
  age: number;
  bmi: number;
  systolicBp: number;
  glucose: number;
  cholesterol: number;
  smoker: boolean;
  familyHistory: boolean;
}

export type RiskLevel = 'low' | 'moderate' | 'high';

export interface PredictionResult {
  disease: Disease;
  probability: number;
  riskLevel: RiskLevel;
  /** Which federated experiment produced the global model that answered. */
  modelVersion: string;
  contributions: Array<{ feature: keyof PatientFeatures; impact: number }>;
}

export interface PredictionApi {
  predict(request: { disease: Disease; features: PatientFeatures }): Promise<PredictionResult>;
}

export type PredictionServices = { prediction: PredictionApi };
