import type { PatientFeatures, PredictionResult, RiskLevel } from '@/features/prediction/api/prediction.api';
import type { Disease } from '@/shared/types/domain';

type Coefficients = Record<keyof PatientFeatures, number>;

/** Stand-in for the aggregated global model: a logistic regression with hand-set coefficients. */
const MODELS: Record<Disease, { bias: number; coef: Coefficients }> = {
  diabetes: { bias: -1.2, coef: { age: 0.35, bmi: 0.55, systolicBp: 0.15, glucose: 1.1, cholesterol: 0.12, smoker: 0.15, familyHistory: 0.6 } },
  heart_disease: { bias: -1.3, coef: { age: 0.7, bmi: 0.2, systolicBp: 0.6, glucose: 0.2, cholesterol: 0.55, smoker: 0.7, familyHistory: 0.45 } },
  ckd: { bias: -2.0, coef: { age: 0.45, bmi: 0.15, systolicBp: 0.65, glucose: 0.5, cholesterol: 0.1, smoker: 0.25, familyHistory: 0.35 } },
};

const normalise = (f: PatientFeatures): Coefficients => ({
  age: (f.age - 50) / 15,
  bmi: (f.bmi - 27) / 5,
  systolicBp: (f.systolicBp - 130) / 20,
  glucose: (f.glucose - 100) / 30,
  cholesterol: (f.cholesterol - 200) / 40,
  smoker: f.smoker ? 1 : 0,
  familyHistory: f.familyHistory ? 1 : 0,
});

export const riskLevelOf = (p: number): RiskLevel => (p < 0.2 ? 'low' : p < 0.5 ? 'moderate' : 'high');

export function scorePatient(disease: Disease, features: PatientFeatures): Omit<PredictionResult, 'modelVersion'> {
  const { bias, coef } = MODELS[disease];
  const x = normalise(features);
  const contributions = (Object.keys(coef) as Array<keyof PatientFeatures>)
    .map((feature) => ({ feature, impact: Math.round(coef[feature] * x[feature] * 1000) / 1000 }))
    .sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact));
  const z = bias + contributions.reduce((sum, c) => sum + c.impact, 0);
  const probability = Math.round((1 / (1 + Math.exp(-z))) * 1000) / 1000;
  return { disease, probability, riskLevel: riskLevelOf(probability), contributions };
}
