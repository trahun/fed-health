import { useCallback, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useAppDispatch } from '@/shared/hooks/useAppDispatch';
import { usePolling } from '@/shared/hooks/usePolling';
import { nodesActions, selectAllNodes, selectNodesMutationError, selectNodesRequest, selectPendingNodeIds, type NodesRootState } from './nodesSlice';
import { fetchNodes, setParticipation } from './thunks';

const POLL_MS = 3000;

export function useNodes() {
  const dispatch = useAppDispatch();
  const nodes = useSelector((s: NodesRootState) => selectAllNodes(s));
  const request = useSelector((s: NodesRootState) => selectNodesRequest(s));
  const mutationError = useSelector((s: NodesRootState) => selectNodesMutationError(s));
  const pendingIds = useSelector((s: NodesRootState) => selectPendingNodeIds(s)).join(',');

  const reload = useCallback(() => { void dispatch(fetchNodes()); }, [dispatch]);
  useEffect(() => { reload(); }, [reload]);
  usePolling(reload, POLL_MS, pendingIds === '');

  const toggle = useCallback((id: string, participating: boolean) => { void dispatch(setParticipation({ id, participating })); }, [dispatch]);
  const dismissError = useCallback(() => { dispatch(nodesActions.mutationErrorDismissed()); }, [dispatch]);
  return { nodes, request, hasData: nodes.length > 0, reload, toggle, mutationError, dismissError, pendingIds: pendingIds ? pendingIds.split(',') : [] };
}
