import { ALGORITHM_LABELS, DISEASE_LABELS } from '@/shared/types/domain';
import { formatDateTime } from '@/shared/lib/format';
import { MetricLineChart } from '@/shared/ui/MetricLineChart';
import { EmptyState, Panel, ProgressBar } from '@/shared/ui/primitives';
import type { Experiment } from '../api/experiments.api';
import { StatusBadge } from './StatusBadge';

export function ExperimentDetail({ experiment: e }: { experiment: Experiment }) {
  return (
    <>
      <Panel>
        <dl className="facts facts--row">
          <div><dt>Status</dt><dd><StatusBadge status={e.status} /></dd></div>
          <div><dt>Disease</dt><dd>{DISEASE_LABELS[e.disease]}</dd></div>
          <div><dt>Method</dt><dd>{ALGORITHM_LABELS[e.algorithm]}{e.differentialPrivacy ? ' + DP' : ''}</dd></div>
          <div><dt>Hospitals per round</dt><dd>{e.clientsPerRound}</dd></div>
          <div><dt>Local epochs</dt><dd>{e.localEpochs}</dd></div>
          <div><dt>Started</dt><dd>{e.startedAt ? formatDateTime(e.startedAt) : 'Not started'}</dd></div>
        </dl>
        <ProgressBar value={e.currentRound} max={e.rounds} label="Round progress" tone={e.status === 'completed' ? 'success' : 'info'} />
        <p className="muted">Round {e.currentRound} of {e.rounds}</p>
      </Panel>
      <Panel title="Global model quality" hint="Evaluated on each hospital’s hold-out set and averaged">
        {e.metrics.length === 0 ? (
          <EmptyState title="No rounds completed yet" hint="Start the experiment to see metrics appear round by round." />
        ) : (
          <MetricLineChart
            data={e.metrics} xKey="round" xLabel="Communication round" yDomain={[0, 1]}
            series={[
              { key: 'auc', label: 'AUC', color: 'var(--chart-1)' },
              { key: 'accuracy', label: 'Accuracy', color: 'var(--chart-2)' },
              { key: 'loss', label: 'Loss', color: 'var(--chart-3)', dashed: true },
            ]}
          />
        )}
      </Panel>
    </>
  );
}
