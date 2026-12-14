import type { Experiment } from '@/features/experiments/api/experiments.api';
import { hashString } from './rng';
import { DISEASE_OFFSET, simulateRound } from './simulator';

/** Moves a running experiment forward according to elapsed wall-clock time (one round per `roundMs`). */
export function advanceExperiment(exp: Experiment, nowMs: number, roundMs: number): void {
  if (exp.status !== 'running' || !exp.startedAt) return;
  const reached = Math.min(exp.rounds, Math.floor((nowMs - Date.parse(exp.startedAt)) / roundMs));
  for (let round = exp.currentRound + 1; round <= reached; round += 1) {
    exp.metrics.push(
      simulateRound(exp.algorithm, round, {
        seed: hashString(exp.id),
        offset: DISEASE_OFFSET[exp.disease],
        dp: exp.differentialPrivacy,
      }),
    );
  }
  exp.currentRound = Math.max(exp.currentRound, reached);
  if (exp.currentRound >= exp.rounds) exp.status = 'completed';
}
