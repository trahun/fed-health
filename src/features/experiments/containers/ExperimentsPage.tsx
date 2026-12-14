import { AsyncBoundary } from '@/shared/ui/AsyncBoundary';
import { PageHeader, Panel } from '@/shared/ui/primitives';
import { ExperimentsTable } from '../components/ExperimentsTable';
import { NewExperimentForm } from '../components/NewExperimentForm';
import { useExperimentsList } from '../model/hooks';

/** Container: wires the model (hooks) to presenters. `canManage` is decided by the app layer (roles). */
export default function ExperimentsPage({ canManage }: { canManage: boolean }) {
  const { experiments, request, hasData, reload, mutation, create, start, dismissMutation } = useExperimentsList();
  return (
    <>
      <PageHeader title="Experiments" subtitle="Each experiment trains one global model across the participating hospitals." />
      {mutation.status === 'failed' && (
        <div className="banner banner--danger" role="alert">
          {mutation.error} <button type="button" className="link-btn" onClick={dismissMutation}>Dismiss</button>
        </div>
      )}
      {canManage && (
        <Panel title="New experiment">
          <NewExperimentForm submitting={mutation.status === 'loading'} onSubmit={create} />
        </Panel>
      )}
      <Panel title="All experiments">
        <AsyncBoundary request={request} hasData={hasData} onRetry={reload} isEmpty={experiments.length === 0} emptyTitle="No experiments yet" emptyHint="Create the first experiment to start training.">
          <ExperimentsTable experiments={experiments} canManage={canManage} onStart={start} />
        </AsyncBoundary>
      </Panel>
    </>
  );
}
