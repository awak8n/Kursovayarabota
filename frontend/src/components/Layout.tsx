import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { UserRole } from '../types';
import { Button } from './Button';

const links: Array<{ to: string; icon: string; label: string; adminOnly?: boolean; roles?: UserRole[] }> = [
  { to: '/', icon: 'dashboard', label: 'Главная' },
  { to: '/races', icon: 'flag', label: 'Скачки' },
  { to: '/horses', icon: 'pets', label: 'Лошади' },
  { to: '/jockeys', icon: 'sports_kabaddi', label: 'Жокеи' },
  { to: '/owners', icon: 'groups', label: 'Владельцы' },
  { to: '/race-results', icon: 'emoji_events', label: 'Результаты' },
  { to: '/reports', icon: 'query_stats', label: 'Отчёты' },
  { to: '/users', icon: 'manage_accounts', label: 'Пользователи', adminOnly: true },
  { to: '/audit-logs', icon: 'history', label: 'Журнал', adminOnly: true },
];

export function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function onLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">JR</div>
          <div>
            <strong>Jockey racing</strong>
            <span>Race intelligence</span>
          </div>
        </div>
        <nav className="nav">
          {links
            .filter((link) => !link.adminOnly || user?.role === 'admin')
            .map((link) => (
              <NavLink key={link.to} to={link.to} end={link.to === '/'}>
                <span className="material-symbols-outlined" aria-hidden="true">{link.icon}</span>
                {link.label}
              </NavLink>
            ))}
        </nav>
        <Button variant="ghost" icon="logout" className="logout-button" onClick={onLogout}>
          Выход
        </Button>
      </aside>
      <main className="main">
        <header className="topbar">
          <div>
            <p className="eyebrow">Информационная система</p>
            <h1>Jockey racing</h1>
          </div>
          <div className="user-chip">
            <span className="material-symbols-outlined" aria-hidden="true">account_circle</span>
            <div>
              <strong>{user?.username}</strong>
              <span>{roleLabel(user?.role)}</span>
            </div>
          </div>
        </header>
        <Outlet />
      </main>
    </div>
  );
}

function roleLabel(role?: UserRole) {
  const labels: Record<UserRole, string> = {
    admin: 'Администратор',
    operator: 'Оператор',
    owner: 'Владелец',
    viewer: 'Наблюдатель',
  };

  return role ? labels[role] : '';
}
