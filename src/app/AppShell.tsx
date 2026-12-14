import { Suspense } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '@/features/auth';
import { NotificationBell } from '@/features/notifications';
import { Spinner } from '@/shared/ui/primitives';
import { NAV_ITEMS } from './permissions';

export function AppShell() {
  const { user, signOut } = useAuth();
  if (!user) return null;
  const items = NAV_ITEMS.filter((item) => item.roles.includes(user.role));
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">FedHealth</div>
        <nav aria-label="Main">
          {items.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => (isActive ? 'nav-link nav-link--active' : 'nav-link')}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <p className="sidebar__note">Patient records never leave the hospitals. Only model updates are shared.</p>
      </aside>
      <div className="shell__main">
        <header className="topbar">
          <span className="muted">{user.institution}</span>
          <div className="topbar__right">
            <NotificationBell />
            <NavLink to="/profile" className="user">{user.displayName}</NavLink>
            <button type="button" className="btn btn--small" onClick={signOut}>Sign out</button>
          </div>
        </header>
        <main className="content">
          <Suspense fallback={<Spinner />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
