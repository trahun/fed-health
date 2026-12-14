import { createApiThunkFactory } from '@/shared/lib/asyncThunk';
import type { HospitalNode, NodesServices } from '../api/nodes.api';

const createApiThunk = createApiThunkFactory<NodesServices>();

export const fetchNodes = createApiThunk<HospitalNode[]>('nodes/fetchAll', (_, { nodes }) => nodes.list());
export const setParticipation = createApiThunk<HospitalNode, { id: string; participating: boolean }>(
  'nodes/setParticipation',
  ({ id, participating }, { nodes }) => nodes.setParticipation(id, participating),
);
