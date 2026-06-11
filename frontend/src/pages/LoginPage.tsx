import { FormEvent, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { Button } from '../components/Button';
import { Field } from '../components/Form';

export function LoginPage() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to="/" replace />;
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await login(username, password);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось войти');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-panel">
        <div className="brand login-brand">
          <div className="brand-mark">JR</div>
          <div>
            <strong>Jockey racing</strong>
            <span>Race intelligence</span>
          </div>
        </div>
        <h1>Вход в систему</h1>
        <p>Управление скачками, результатами, владельцами и отчётами в едином рабочем пространстве.</p>
        <form onSubmit={onSubmit} className="stack">
          <Field label="Логин" value={username} onChange={(event) => setUsername(event.target.value)} required />
          <Field
            label="Пароль"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          {error ? <div className="state state-error">{error}</div> : null}
          <Button type="submit" icon="login" disabled={submitting}>
            {submitting ? 'Входим...' : 'Войти'}
          </Button>
        </form>
      </section>
    </main>
  );
}
