import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { isMockMode } from '../api';
import { useAuth } from '../auth/AuthContext';

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <NavLink to="/rooms" className="brand" aria-label="На главную">
          <span className="brand-mark">▶</span>
          <span>WatchRoom</span>
        </NavLink>

        <nav className="main-nav">
          <NavLink to="/rooms">Комнаты</NavLink>
          <NavLink to="/rooms/new">Создать</NavLink>
          <NavLink to="/profile">Профиль</NavLink>
        </nav>

        <div className="user-menu">
          {isMockMode && <span className="badge">Demo</span>}
          <span className="user-name">{user?.displayName}</span>
          <button className="button button-ghost" type="button" onClick={handleLogout}>
            Выйти
          </button>
        </div>
      </header>

      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
