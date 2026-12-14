import { Link, useParams } from 'react-router-dom';
import { AsyncBoundary } from '@/shared/ui/AsyncBoundary';
import { EmptyState, PageHeader } from '@/shared/ui/primitives';
import { ExperimentDetail } from '../components/ExperimentDetail';
import { useExperiment } from '../model/hooks';

export default function ExperimentDetailPage() {
  const { id } = useParams();
  const { experiment, request, hasData, reload } = useExperiment(id);
  return (
    <>
      <PageHeader title={experiment?.name ?? 'Experiment'} actions={<Link className="btn" to="/experiments">Back to experiments</Link>} />
      <AsyncBoundary request={request} hasData={hasData} onRetry={reload}>
        {experiment ? <ExperimentDetail experiment={experiment} /> : <EmptyState title="Experiment not found" hint="It may have been removed." />}
      </AsyncBoundary>
    </>
  );
}
