import type { NewExperimentInput } from '../api/experiments.api';

export type ValidationErrors = Partial<Record<keyof NewExperimentInput, string>>;

const isIntInRange = (v: number, min: number, max: number) => Number.isInteger(v) && v >= min && v <= max;

/** Pure business rules for a new federated experiment. */
export function validateNewExperiment(input: NewExperimentInput): ValidationErrors {
  const errors: ValidationErrors = {};
  const name = input.name.trim();
  if (name.length < 3 || name.length > 60) errors.name = 'Use 3–60 characters';
  if (!isIntInRange(input.rounds, 1, 100)) errors.rounds = 'Rounds must be a whole number from 1 to 100';
  if (!isIntInRange(input.clientsPerRound, 2, 20)) errors.clientsPerRound = 'Choose 2–20 hospitals per round';
  if (!isIntInRange(input.localEpochs, 1, 20)) errors.localEpochs = 'Local epochs must be 1–20';
  return errors;
}
