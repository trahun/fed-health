import { formatNumber, formatPercent, timeAgo } from '@/shared/lib/format';
import { Badge, ProgressBar, type Tone } from '@/shared/ui/primitives';
import type { HospitalNode, NodeStatus } from '../api/nodes.api';

const STATUS: Record<NodeStatus, { tone: Tone; label: string }> = {
  online: { tone: 'success', label: 'Online' },
  training: { tone: 'info', label: 'Training' },
  offline: { tone: 'danger', label: 'Offline' },
};

interface Props {
  node: HospitalNode;
  canManage: boolean;
  busy: boolean;
  onToggle: (participating: boolean) => void;
}

export function NodeCard({ node, canManage, busy, onToggle }: Props) {
  const { tone, label } = STATUS[node.status];
  const budgetTone: Tone = node.epsilonSpent / node.epsilonBudget > 0.85 ? 'danger' : node.epsilonSpent / node.epsilonBudget > 0.6 ? 'warning' : 'success';
  return (
    <article className={`node ${node.participating ? '' : 'node--paused'}`}>
      <header>
        <div>
          <h3>{node.name}</h3>
          <span className="muted">{node.city} · seen {timeAgo(node.lastSeen)}</span>
        </div>
        <Badge tone={tone}>{label}</Badge>
      </header>
      <dl className="facts facts--row">
        <div><dt>Local records</dt><dd className="num">{formatNumber(node.samples)}</dd></div>
        <div><dt>Positive cases</dt><dd className="num">{formatPercent(node.positiveRate, 0)}</dd></div>
      </dl>
      <div>
        <div className="node__budget"><span>Privacy budget</span><span className="num">{node.epsilonSpent.toFixed(1)} / {node.epsilonBudget.toFixed(1)} ε</span></div>
        <ProgressBar value={node.epsilonSpent} max={node.epsilonBudget} tone={budgetTone} label={`${node.name} privacy budget used`} />
      </div>
      <label className="switch">
        <input type="checkbox" role="switch" checked={node.participating} disabled={!canManage || busy} onChange={(e) => onToggle(e.target.checked)} />
        <span>{node.participating ? 'Included in training rounds' : 'Excluded from training rounds'}</span>
      </label>
    </article>
  );
}
