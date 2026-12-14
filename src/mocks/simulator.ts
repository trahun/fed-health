import type { RoundMetric } from '@/features/experiments/api/experiments.api';
import type { Algorithm, Disease } from '@/shared/types/domain';
import { mulberry32 } from './rng';

/**
 * SYNTHETIC learning curves. The numbers are NOT results of real training: they only make the
 * UI behave like a federated-learning dashboard (saturating AUC, non-IID and DP penalties).
 * Replace the mock backend with real training logs when they are available.
 */
const PROFILE: Record<Algorithm, { ceiling: number; rate: number }> = {
  fedavg: { ceiling: 0.862, rate: 0.1 },
  fedprox: { ceiling: 0.874, rate: 0.11 },
  scaffold: { ceiling: 0.884, rate: 0.14 },
  custom: { ceiling: 0.897, rate: 0.15 },
};

export const DISEASE_OFFSET: Record<Disease, number> = { diabetes: 0, heart_disease: -0.025, ckd: 0.012 };
const CENTRALIZED_CEILING = 0.912;

export interface SimulationOptions {
  seed: number;
  offset?: number;
  heterogeneity?: number;
  dp?: boolean;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const round4 = (v: number) => Math.round(v * 10000) / 10000;

export function simulateRound(algorithm: Algorithm, round: number, opts: SimulationOptions): RoundMetric {
  const { ceiling, rate } = PROFILE[algorithm];
  const penalty = (opts.heterogeneity ?? 0.3) * 0.05 + (opts.dp ? 0.015 : 0);
  const noise = (mulberry32(opts.seed + round * 7919)() - 0.5) * 0.012;
  const auc = clamp(0.5 + (ceiling + (opts.offset ?? 0) - penalty - 0.5) * (1 - Math.exp(-rate * round)) + noise, 0.5, 0.99);
  const accuracy = clamp(auc - 0.045 + noise * 0.5, 0.5, 0.98);
  const loss = clamp(0.693 * Math.exp(-rate * round * 0.9) + (1 - auc) * 0.9 + Math.abs(noise) * 0.5, 0.05, 0.8);
  return { round, auc: round4(auc), accuracy: round4(accuracy), loss: round4(loss) };
}

export function simulateCurve(algorithm: Algorithm, rounds: number, opts: SimulationOptions): RoundMetric[] {
  return Array.from({ length: rounds }, (_, i) => simulateRound(algorithm, i + 1, opts));
}

/** Upper-bound reference: a model trained on pooled data (impossible under privacy constraints). */
export function simulateCentralized(round: number, offset = 0): number {
  return round4(0.5 + (CENTRALIZED_CEILING + offset - 0.5) * (1 - Math.exp(-0.2 * round)));
}
