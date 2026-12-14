import { NavLink } from 'react-router-dom';
import { useNotificationsBootstrap, useUnreadCount } from '../model/hooks';

/** Always-mounted container in the app header; updates whenever ANY feature publishes an event. */
export function NotificationBell() {
  useNotificationsBootstrap();
  const unread = useUnreadCount();
  return (
    <NavLink to="/notifications" className="bell" aria-label={unread > 0 ? `${unread} unread notifications` : 'Notifications'}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9Z" /><path d="M10 20a2 2 0 0 0 4 0" />
      </svg>
      {unread > 0 && <span className="bell__count">{unread}</span>}
    </NavLink>
  );
}
