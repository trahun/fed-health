import type { PatientFeatures } from '../api/prediction.api';

export type FeatureErrors = Partial<Record<keyof PatientFeatures, string>>;

const RANGES: Array<[keyof PatientFeatures, number, number, string]> = [
  ['age', 18, 100, 'Age must be between 18 and 100'],
  ['bmi', 12, 60, 'BMI must be between 12 and 60'],
  ['systolicBp', 80, 220, 'Systolic pressure must be 80–220 mmHg'],
  ['glucose', 50, 400, 'Glucose must be 50–400 mg/dL'],
  ['cholesterol', 90, 400, 'Cholesterol must be 90–400 mg/dL'],
];

export function validateFeatures(features: PatientFeatures): FeatureErrors {
  const errors: FeatureErrors = {};
  RANGES.forEach(([key, min, max, message]) => {
    const value = features[key] as number;
    if (!Number.isFinite(value) || value < min || value > max) errors[key] = message;
  });
  return errors;
}
