import { FormEvent, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { isMockMode } from '../api';
import { useAuth } from '../auth/AuthContext';

export function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState(isMockMode ? 'demo@mail.ru' : '');
  const [password, setPassword] = useState(isMockMode ? '12345678' : '');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const from = (location.state as { from?: string } | null)?.from ?? '/rooms';

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      await login({ email, password });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось выполнить вход');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-header">
          <span className="brand-mark">▶</span>
          <h1>Вход в WatchRoom</h1>
          <p>Авторизуйтесь, чтобы создавать комнаты, смотреть видео вместе и писать в чат.</p>
        </div>

        {isMockMode && (
          <div className="notice">
            Демо-режим: можно войти под <strong>demo@mail.ru</strong> / <strong>12345678</strong>.
          </div>
        )}

        <form className="form" onSubmit={handleSubmit}>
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
            {isSubmitting ? 'Вход...' : 'Войти'}
          </button>
        </form>

        <p className="auth-footer">
          Нет аккаунта? <Link to="/register">Зарегистрироваться</Link>
        </p>
      </section>
    </main>
  );
}
