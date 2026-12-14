import { formatNumber } from '@/shared/lib/format';
import type { AnalyticsSummary } from '../api/dashboard.api';

export function KpiStrip({ kpis }: { kpis: AnalyticsSummary['kpis'] }) {
  const items = [
    { label: 'Hospitals in federation', value: String(kpis.participatingNodes) },
    { label: 'Records used in training', value: formatNumber(kpis.totalSamples) },
    { label: 'Experiments running', value: String(kpis.activeExperiments) },
    { label: 'Best AUC for this disease', value: kpis.bestAuc === null ? '—' : kpis.bestAuc.toFixed(3) },
  ];
  return (
    <dl className="kpi-strip">
      {items.map((item) => (
        <div key={item.label}>
          <dd>{item.value}</dd>
          <dt>{item.label}</dt>
        </div>
      ))}
    </dl>
  );
}
