import { Badge, type Tone } from '@/shared/ui/primitives';
import type { ExperimentStatus } from '../api/experiments.api';

const TONES: Record<ExperimentStatus, { tone: Tone; label: string }> = {
  queued: { tone: 'neutral', label: 'Queued' },
  running: { tone: 'info', label: 'Running' },
  completed: { tone: 'success', label: 'Completed' },
};

export function StatusBadge({ status }: { status: ExperimentStatus }) {
  const { tone, label } = TONES[status];
  return <Badge tone={tone}>{label}</Badge>;
}
