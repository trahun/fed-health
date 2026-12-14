import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { LoginForm } from '../components/LoginForm';
import { useAuth } from '../model/hooks';

export default function LoginPage() {
  const { isAuthenticated, loginRequest, signIn } = useAuth();
  const navigate = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/dashboard';

  useEffect(() => {
    if (isAuthenticated) navigate(from, { replace: true });
  }, [isAuthenticated, from, navigate]);

  return (
    <main className="login">
      <section className="login__intro">
        <h1>FedHealth Console</h1>
        <p>Train disease-prediction models across hospitals without moving patient records. Monitor every round, every node and every privacy budget in one place.</p>
      </section>
      <section className="login__form">
        <h2>Sign in</h2>
        <LoginForm onSubmit={(e, p) => void signIn(e, p)} loading={loginRequest.status === 'loading'} error={loginRequest.error} />
      </section>
    </main>
  );
}
