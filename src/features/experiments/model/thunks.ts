import { createApiThunkFactory } from '@/shared/lib/asyncThunk';
import type { Experiment, ExperimentsServices, NewExperimentInput } from '../api/experiments.api';

const createApiThunk = createApiThunkFactory<ExperimentsServices>();

export const fetchExperiments = createApiThunk<Experiment[]>('experiments/fetchAll', (_, { experiments }) => experiments.list());
export const createExperiment = createApiThunk<Experiment, NewExperimentInput>('experiments/create', (input, { experiments }) => experiments.create(input));
export const startExperiment = createApiThunk<Experiment, string>('experiments/start', (id, { experiments }) => experiments.start(id));
