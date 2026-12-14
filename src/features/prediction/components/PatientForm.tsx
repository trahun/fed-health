import { DISEASES, DISEASE_LABELS, type Disease } from '@/shared/types/domain';
import type { PatientFeatures } from '../api/prediction.api';
import type { FeatureErrors } from '../model/validation';

interface Props {
  disease: Disease;
  features: PatientFeatures;
  errors: FeatureErrors;
  loading: boolean;
  onDisease: (d: Disease) => void;
  onChange: (patch: Partial<PatientFeatures>) => void;
  onSubmit: () => void;
  onReset: () => void;
}

const NUMERIC: Array<{ key: 'age' | 'bmi' | 'systolicBp' | 'glucose' | 'cholesterol'; label: string; unit: string }> = [
  { key: 'age', label: 'Age', unit: 'years' },
  { key: 'bmi', label: 'Body mass index', unit: 'kg/m²' },
  { key: 'systolicBp', label: 'Systolic blood pressure', unit: 'mmHg' },
  { key: 'glucose', label: 'Fasting glucose', unit: 'mg/dL' },
  { key: 'cholesterol', label: 'Total cholesterol', unit: 'mg/dL' },
];

export function PatientForm({ disease, features, errors, loading, onDisease, onChange, onSubmit, onReset }: Props) {
  return (
    <form className="form form--grid" onSubmit={(e) => { e.preventDefault(); onSubmit(); }} noValidate>
      <label className="span-2">
        Condition to assess
        <select value={disease} onChange={(e) => onDisease(e.target.value as Disease)}>
          {DISEASES.map((d) => <option key={d} value={d}>{DISEASE_LABELS[d]}</option>)}
        </select>
      </label>
      {NUMERIC.map(({ key, label, unit }) => (
        <label key={key}>
          {label} <span className="muted">({unit})</span>
          <input type="number" value={Number.isNaN(features[key]) ? '' : features[key]} onChange={(e) => onChange({ [key]: e.target.value === '' ? NaN : Number(e.target.value) })} />
          {errors[key] && <span className="field-error">{errors[key]}</span>}
        </label>
      ))}
      <label className="check"><input type="checkbox" checked={features.smoker} onChange={(e) => onChange({ smoker: e.target.checked })} />Current smoker</label>
      <label className="check"><input type="checkbox" checked={features.familyHistory} onChange={(e) => onChange({ familyHistory: e.target.checked })} />Family history of the condition</label>
      <div className="span-2 actions">
        <button className="btn btn--primary" type="submit" disabled={loading}>{loading ? 'Calculating…' : 'Estimate risk'}</button>
        <button className="btn" type="button" onClick={onReset}>Reset</button>
      </div>
    </form>
  );
}
