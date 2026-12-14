import { useState, type FormEvent } from 'react';
import { ALGORITHMS, ALGORITHM_LABELS, DISEASES, DISEASE_LABELS } from '@/shared/types/domain';
import type { NewExperimentInput } from '../api/experiments.api';
import { validateNewExperiment, type ValidationErrors } from '../model/validation';

const DEFAULTS: NewExperimentInput = { name: '', disease: 'diabetes', algorithm: 'fedavg', rounds: 20, clientsPerRound: 4, localEpochs: 3, differentialPrivacy: false };

interface Props {
  submitting: boolean;
  /** Resolves to true when the experiment was created, so the form can reset itself. */
  onSubmit: (input: NewExperimentInput) => Promise<boolean>;
}

export function NewExperimentForm({ submitting, onSubmit }: Props) {
  const [draft, setDraft] = useState<NewExperimentInput>(DEFAULTS);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const set = <K extends keyof NewExperimentInput>(key: K, value: NewExperimentInput[K]) => setDraft((d) => ({ ...d, [key]: value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const found = validateNewExperiment(draft);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    if (await onSubmit({ ...draft, name: draft.name.trim() })) setDraft(DEFAULTS);
  };

  const numberField = (key: 'rounds' | 'clientsPerRound' | 'localEpochs', label: string) => (
    <label>
      {label}
      <input type="number" value={draft[key]} onChange={(e) => set(key, Number(e.target.value))} />
      {errors[key] && <span className="field-error">{errors[key]}</span>}
    </label>
  );

  return (
    <form className="form form--grid" onSubmit={(e) => void submit(e)} noValidate>
      <label className="span-2">
        Experiment name
        <input value={draft.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Diabetes · FedProx, μ = 0.01" />
        {errors.name && <span className="field-error">{errors.name}</span>}
      </label>
      <label>
        Disease
        <select value={draft.disease} onChange={(e) => set('disease', e.target.value as NewExperimentInput['disease'])}>
          {DISEASES.map((d) => <option key={d} value={d}>{DISEASE_LABELS[d]}</option>)}
        </select>
      </label>
      <label>
        Aggregation method
        <select value={draft.algorithm} onChange={(e) => set('algorithm', e.target.value as NewExperimentInput['algorithm'])}>
          {ALGORITHMS.map((a) => <option key={a} value={a}>{ALGORITHM_LABELS[a]}</option>)}
        </select>
      </label>
      {numberField('rounds', 'Communication rounds')}
      {numberField('clientsPerRound', 'Hospitals per round')}
      {numberField('localEpochs', 'Local epochs')}
      <label className="check">
        <input type="checkbox" checked={draft.differentialPrivacy} onChange={(e) => set('differentialPrivacy', e.target.checked)} />
        Add differential-privacy noise
      </label>
      <div className="span-2">
        <button className="btn btn--primary" type="submit" disabled={submitting}>{submitting ? 'Creating…' : 'Create experiment'}</button>
      </div>
    </form>
  );
}
