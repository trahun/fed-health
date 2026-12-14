import type { Algorithm, Disease } from '@/shared/types/domain';

export type ExperimentStatus = 'queued' | 'running' | 'completed';

export interface RoundMetric {
  round: number;
  auc: number;
  accuracy: number;
  loss: number;
}

export interface Experiment {
  id: string;
  name: string;
  disease: Disease;
  algorithm: Algorithm;
  rounds: number;
  clientsPerRound: number;
  localEpochs: number;
  differentialPrivacy: boolean;
  status: ExperimentStatus;
  currentRound: number;
  metrics: RoundMetric[];
  createdAt: string;
  startedAt: string | null;
}

export type NewExperimentInput = Pick<
  Experiment,
  'name' | 'disease' | 'algorithm' | 'rounds' | 'clientsPerRound' | 'localEpochs' | 'differentialPrivacy'
>;

export interface ExperimentsApi {
  list(): Promise<Experiment[]>;
  create(input: NewExperimentInput): Promise<Experiment>;
  start(id: string): Promise<Experiment>;
}

export type ExperimentsServices = { experiments: ExperimentsApi };
