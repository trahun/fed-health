import { AsyncBoundary } from '@/shared/ui/AsyncBoundary';
import { PageHeader } from '@/shared/ui/primitives';
import { NodeCard } from '../components/NodeCard';
import { useNodes } from '../model/hooks';

export default function NodesPage({ canManage }: { canManage: boolean }) {
  const { nodes, request, hasData, reload, toggle, mutationError, dismissError, pendingIds } = useNodes();
  return (
    <>
      <PageHeader
        title="Hospital nodes"
        subtitle={canManage ? 'Decide which hospitals take part in the next training rounds.' : 'Only hospital administrators can change participation.'}
      />
      {mutationError && (
        <div className="banner banner--danger" role="alert">
          {mutationError} <button type="button" className="link-btn" onClick={dismissError}>Dismiss</button>
        </div>
      )}
      <AsyncBoundary request={request} hasData={hasData} onRetry={reload} isEmpty={nodes.length === 0} emptyTitle="No hospitals have joined yet">
        <div className="node-grid">
          {nodes.map((n) => (
            <NodeCard key={n.id} node={n} canManage={canManage} busy={pendingIds.includes(n.id)} onToggle={(value) => toggle(n.id, value)} />
          ))}
        </div>
      </AsyncBoundary>
    </>
  );
}
