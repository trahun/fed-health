import { AsyncBoundary } from '@/shared/ui/AsyncBoundary';
import { MetricLineChart } from '@/shared/ui/MetricLineChart';
import { PageHeader, Panel } from '@/shared/ui/primitives';
import { ALGORITHMS, ALGORITHM_LABELS, DISEASES, DISEASE_LABELS, type Disease } from '@/shared/types/domain';
import { ContributionChart } from '../components/ContributionChart';
import { FederationMap } from '../components/FederationMap';
import { KpiStrip } from '../components/KpiStrip';
import { useDashboard } from '../model/hooks';

const COLORS = ['var(--chart-3)', 'var(--chart-2)', 'var(--chart-4)', 'var(--chart-1)'];

export default function DashboardPage() {
  const { disease, summary, request, hasData, reload, selectDisease } = useDashboard();
  const series = [
    ...ALGORITHMS.map((a, i) => ({ key: a, label: ALGORITHM_LABELS[a], color: COLORS[i] })),
    { key: 'centralized', label: 'Centralised (upper bound)', color: 'var(--muted)', dashed: true },
  ];
  return (
    <>
      <PageHeader
        title="Federation overview"
        subtitle="Simulated data for demonstration. Connect a real training backend to see live metrics."
        actions={
          <label className="inline-field">
            Disease
            <select value={disease} onChange={(e) => selectDisease(e.target.value as Disease)}>
              {DISEASES.map((d) => <option key={d} value={d}>{DISEASE_LABELS[d]}</option>)}
            </select>
          </label>
        }
      />
      <AsyncBoundary request={request} hasData={hasData} onRetry={reload}>
        {summary && (
          <>
            <KpiStrip kpis={summary.kpis} />
            <div className="split">
              <Panel title="Federation map" hint="Hospital size = aggregation weight">
                <FederationMap contributions={summary.contributions} />
              </Panel>
              <Panel title="Convergence of the global model" hint="AUC by communication round">
                <MetricLineChart data={summary.convergence} xKey="round" xLabel="Communication round" yDomain={[0.5, 0.95]} series={series} />
              </Panel>
            </div>
            <Panel title="Contribution of each hospital" hint="Share of the weighted average n_k / n">
              <ContributionChart contributions={summary.contributions} />
            </Panel>
          </>
        )}
      </AsyncBoundary>
    </>
  );
}
