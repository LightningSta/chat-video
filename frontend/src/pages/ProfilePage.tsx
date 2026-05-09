import { useAuth } from '../auth/AuthContext';

export function ProfilePage() {
  const { user } = useAuth();

  return (
    <section className="page-section narrow-section">
      <div className="page-header">
        <div>
          <p className="eyebrow">Аккаунт</p>
          <h1>Профиль пользователя</h1>
          <p>Данные текущего пользователя, полученные после авторизации.</p>
        </div>
      </div>

      <div className="profile-card">
        <div className="avatar">{user?.displayName?.slice(0, 1).toUpperCase() ?? 'U'}</div>
        <div>
          <h2>{user?.displayName}</h2>
          <p>{user?.email}</p>
          {user?.createdAt && <span>Зарегистрирован: {new Date(user.createdAt).toLocaleDateString('ru-RU')}</span>}
        </div>
      </div>
    </section>
  );
}
