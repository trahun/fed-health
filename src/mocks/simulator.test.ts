import { describe, expect, it } from 'vitest';
import { scorePatient } from './predictionModel';
import { simulateCurve } from './simulator';

describe('simulator', () => {
  const opts = { seed: 42 };

  it('is deterministic for the same seed', () => {
    expect(simulateCurve('fedavg', 10, opts)).toEqual(simulateCurve('fedavg', 10, opts));
  });

  it('improves over rounds and ranks methods as expected', () => {
    const avg = simulateCurve('fedavg', 30, opts);
    const custom = simulateCurve('custom', 30, opts);
    expect(avg[29].auc).toBeGreaterThan(avg[0].auc + 0.15);
    expect(custom[29].auc).toBeGreaterThan(avg[29].auc);
  });

  it('applies a utility penalty for differential privacy', () => {
    const plain = simulateCurve('fedprox', 30, opts)[29].auc;
    const dp = simulateCurve('fedprox', 30, { ...opts, dp: true })[29].auc;
    expect(dp).toBeLessThan(plain);
  });
});

describe('prediction model', () => {
  const base = { age: 50, bmi: 27, systolicBp: 130, glucose: 100, cholesterol: 200, smoker: false, familyHistory: false };

  it('raises the risk for worse measurements', () => {
    const healthy = scorePatient('diabetes', base).probability;
    const risky = scorePatient('diabetes', { ...base, glucose: 180, bmi: 35, familyHistory: true }).probability;
    expect(risky).toBeGreaterThan(healthy);
  });
});
