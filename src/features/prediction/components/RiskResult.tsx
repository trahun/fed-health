import { formatPercent } from '@/shared/lib/format';
import { Badge, type Tone } from '@/shared/ui/primitives';
import type { PatientFeatures, PredictionResult, RiskLevel } from '../api/prediction.api';

const LEVEL: Record<RiskLevel, { tone: Tone; label: string }> = {
  low: { tone: 'success', label: 'Lower risk' },
  moderate: { tone: 'warning', label: 'Moderate risk' },
  high: { tone: 'danger', label: 'Higher risk' },
};

const FEATURE_LABELS: Record<keyof PatientFeatures, string> = {
  age: 'Age', bmi: 'Body mass index', systolicBp: 'Blood pressure', glucose: 'Glucose', cholesterol: 'Cholesterol', smoker: 'Smoking', familyHistory: 'Family history',
};

export function RiskResult({ result }: { result: PredictionResult }) {
  const { tone, label } = LEVEL[result.riskLevel];
  const maxImpact = Math.max(...result.contributions.map((c) => Math.abs(c.impact)), 0.001);
  return (
    <div className="risk">
      <div className="risk__score">
        <span className="risk__value">{formatPercent(result.probability, 0)}</span>
        <Badge tone={tone}>{label}</Badge>
      </div>
      <p className="muted">Answered by the global model <strong>{result.modelVersion}</strong>, trained across hospitals without sharing patient records.</p>
      <h3>What moved the estimate</h3>
      <ul className="impact">
        {result.contributions.map((c) => (
          <li key={c.feature}>
            <span>{FEATURE_LABELS[c.feature]}</span>
            <span className="impact__track" aria-hidden="true">
              <span className={c.impact >= 0 ? 'impact__bar impact__bar--up' : 'impact__bar impact__bar--down'} style={{ width: `${(Math.abs(c.impact) / maxImpact) * 100}%` }} />
            </span>
            <span className="num">{c.impact >= 0 ? '+' : '−'}{Math.abs(c.impact).toFixed(2)}</span>
          </li>
        ))}
      </ul>
      <p className="disclaimer">Research prototype. This estimate is not a diagnosis and must not be used for clinical decisions.</p>
    </div>
  );
}
