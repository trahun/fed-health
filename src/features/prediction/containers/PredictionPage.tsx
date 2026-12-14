import { EmptyState, ErrorState, PageHeader, Panel, Spinner } from '@/shared/ui/primitives';
import { PatientForm } from '../components/PatientForm';
import { RiskResult } from '../components/RiskResult';
import { usePrediction } from '../model/hooks';

export default function PredictionPage() {
  const { disease, features, errors, result, request, change, selectDisease, reset, submit } = usePrediction();
  return (
    <>
      <PageHeader title="Risk prediction" subtitle="Enter a patient’s measurements to query the best global model for the selected condition." />
      <div className="split split--even">
        <Panel title="Patient measurements">
          <PatientForm disease={disease} features={features} errors={errors} loading={request.status === 'loading'} onDisease={selectDisease} onChange={change} onSubmit={submit} onReset={reset} />
        </Panel>
        <Panel title="Estimated risk">
          {request.status === 'loading' && <Spinner label="Asking the global model…" />}
          {request.status === 'failed' && <ErrorState message={request.error ?? 'Unknown error'} onRetry={submit} />}
          {request.status !== 'loading' && request.status !== 'failed' && (result ? <RiskResult result={result} /> : <EmptyState title="No estimate yet" hint="Fill in the measurements and choose Estimate risk." />)}
        </Panel>
      </div>
    </>
  );
}
