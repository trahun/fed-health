import { useState, type FormEvent } from 'react';

interface Props {
  onSubmit: (email: string, password: string) => void;
  loading: boolean;
  error: string | null;
}

const DEMO_ACCOUNTS = [
  { label: 'Researcher', email: 'researcher@demo.kz' },
  { label: 'Hospital admin', email: 'admin@demo.kz' },
  { label: 'Clinician', email: 'clinician@demo.kz' },
];

/** Presenter: owns only the form fields, delegates everything else through props. */
export function LoginForm({ onSubmit, loading, error }: Props) {
  const [email, setEmail] = useState('researcher@demo.kz');
  const [password, setPassword] = useState('demo');
  const submit = (e: FormEvent) => { e.preventDefault(); onSubmit(email, password); };

  return (
    <form className="form" onSubmit={submit}>
      <label>
        Email
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" />
      </label>
      <label>
        Password
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
      </label>
      {error && <p className="field-error" role="alert">{error}</p>}
      <button className="btn btn--primary" type="submit" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
      <div className="demo-accounts">
        <span className="muted">Demo accounts (password “demo”):</span>
        {DEMO_ACCOUNTS.map((a) => (
          <button key={a.email} type="button" className="chip" onClick={() => { setEmail(a.email); setPassword('demo'); }}>{a.label}</button>
        ))}
      </div>
    </form>
  );
}
