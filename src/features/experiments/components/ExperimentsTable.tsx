import { Link } from 'react-router-dom';
import { ALGORITHM_LABELS, DISEASE_LABELS } from '@/shared/types/domain';
import { ProgressBar } from '@/shared/ui/primitives';
import type { Experiment } from '../api/experiments.api';
import { StatusBadge } from './StatusBadge';

interface Props {
  experiments: Experiment[];
  canManage: boolean;
  onStart: (id: string) => void;
}

export function ExperimentsTable({ experiments, canManage, onStart }: Props) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr><th>Experiment</th><th>Disease</th><th>Method</th><th>Progress</th><th>AUC</th><th>Status</th>{canManage && <th />}</tr>
        </thead>
        <tbody>
          {experiments.map((e) => {
            const last = e.metrics[e.metrics.length - 1];
            return (
              <tr key={e.id}>
                <td><Link to={`/experiments/${e.id}`}>{e.name}</Link></td>
                <td>{DISEASE_LABELS[e.disease]}</td>
                <td>{ALGORITHM_LABELS[e.algorithm]}{e.differentialPrivacy ? ' + DP' : ''}</td>
                <td className="cell-progress">
                  <ProgressBar value={e.currentRound} max={e.rounds} label={`${e.name} progress`} tone={e.status === 'completed' ? 'success' : 'info'} />
                  <span className="muted">{e.currentRound}/{e.rounds}</span>
                </td>
                <td className="num">{last ? last.auc.toFixed(3) : '—'}</td>
                <td><StatusBadge status={e.status} /></td>
                {canManage && (
                  <td>{e.status === 'queued' && <button type="button" className="btn btn--small" onClick={() => onStart(e.id)}>Start training</button>}</td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
