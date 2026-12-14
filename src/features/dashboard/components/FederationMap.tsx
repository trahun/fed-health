import type { AnalyticsSummary } from '../api/dashboard.api';

/**
 * The signature visual: hospitals around the aggregation server. Node size follows its
 * aggregation weight n_k / n; nodes pulse while a training round is in progress.
 */
export function FederationMap({ contributions }: { contributions: AnalyticsSummary['contributions'] }) {
  const size = 320;
  const c = size / 2;
  const radius = 118;
  const max = Math.max(...contributions.map((n) => n.weight), 0.0001);
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="fed-map" role="img" aria-label="Federation map: hospitals sized by their aggregation weight">
      <circle cx={c} cy={c} r={radius} fill="none" stroke="var(--line)" strokeDasharray="2 5" />
      {contributions.map((n, i) => {
        const angle = (i / contributions.length) * Math.PI * 2 - Math.PI / 2;
        const x = c + radius * Math.cos(angle);
        const y = c + radius * Math.sin(angle);
        const r = 10 + (n.weight / max) * 14;
        return (
          <g key={n.nodeId}>
            <line x1={c} y1={c} x2={x} y2={y} stroke="var(--chart-1)" strokeOpacity="0.35" strokeWidth={1 + (n.weight / max) * 2} />
            <circle cx={x} cy={y} r={r} className={n.training ? 'fed-map__node fed-map__node--live' : 'fed-map__node'} />
            <text x={x} y={y + r + 13} textAnchor="middle" className="fed-map__label">{n.nodeName.replace('Hospital ', 'H-')}</text>
          </g>
        );
      })}
      <circle cx={c} cy={c} r={26} className="fed-map__core" />
      <text x={c} y={c + 4} textAnchor="middle" className="fed-map__core-label">Global</text>
    </svg>
  );
}
