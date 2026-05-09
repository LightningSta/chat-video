import { FormEvent, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export function RegisterPage() {
  const { register, isAuthenticated } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/rooms" replace />;
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      await register({ displayName, email, password });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось зарегистрироваться');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-header">
          <span className="brand-mark">▶</span>
          <h1>Регистрация</h1>
          <p>Создайте аккаунт для доступа к комнатам совместного просмотра.</p>
        </div>

        <form className="form" onSubmit={handleSubmit}>
          <label>
            Имя пользователя
            <input
              type="text"
              value={displayName}
              placeholder="Назар Федоров"
              required
              minLength={2}
              onChange={(event) => setDisplayName(event.target.value)}
            />
          </label>

          <label>
            Электронная почта
            <input
              type="email"
              value={email}
              placeholder="user@mail.ru"
              required
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>

          <label>
            Пароль
            <input
              type="password"
              value={password}
              placeholder="Минимум 8 символов"
              required
              minLength={8}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>

          {error && <p className="form-error">{error}</p>}

          <button className="button button-primary button-full" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Создание...' : 'Создать аккаунт'}
          </button>
        </form>

        <p className="auth-footer">
          Уже есть аккаунт? <Link to="/login">Войти</Link>
        </p>
      </section>
    </main>
  );
}
