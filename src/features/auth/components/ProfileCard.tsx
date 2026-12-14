import { useState, type FormEvent } from 'react';
import type { ProfilePatch, User } from '../api/auth.api';

const ROLE_LABELS = { researcher: 'Researcher', hospital_admin: 'Hospital administrator', clinician: 'Clinician' } as const;

interface Props {
  user: User;
  saving: boolean;
  error: string | null;
  saved: boolean;
  onSave: (patch: ProfilePatch) => void;
}

export function ProfileCard({ user, saving, error, saved, onSave }: Props) {
  const [displayName, setDisplayName] = useState(user.displayName);
  const [institution, setInstitution] = useState(user.institution);
  const submit = (e: FormEvent) => { e.preventDefault(); onSave({ displayName, institution }); };

  return (
    <form className="form" onSubmit={submit}>
      <dl className="facts">
        <div><dt>Email</dt><dd>{user.email}</dd></div>
        <div><dt>Role</dt><dd>{ROLE_LABELS[user.role]}</dd></div>
      </dl>
      <label>Display name<input value={displayName} onChange={(e) => setDisplayName(e.target.value)} required /></label>
      <label>Institution<input value={institution} onChange={(e) => setInstitution(e.target.value)} /></label>
      {error && <p className="field-error" role="alert">{error}</p>}
      {saved && !error && <p className="field-ok" role="status">Profile saved</p>}
      <button className="btn btn--primary" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save profile'}</button>
    </form>
  );
}
