import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <main className="auth-page">
      <section className="empty-card">
        <h1>Страница не найдена</h1>
        <p>Проверьте адрес или вернитесь к списку комнат.</p>
        <Link className="button button-primary" to="/rooms">
          К комнатам
        </Link>
      </section>
    </main>
  );
}
