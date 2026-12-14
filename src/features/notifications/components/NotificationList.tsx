import { timeAgo } from '@/shared/lib/format';
import { Badge, type Tone } from '@/shared/ui/primitives';
import type { AppNotification, NotificationLevel } from '../api/notifications.api';

const TONES: Record<NotificationLevel, Tone> = { info: 'info', success: 'success', warning: 'warning', error: 'danger' };
const SOURCES = { experiments: 'Experiments', nodes: 'Hospital nodes', system: 'System' } as const;

export function NotificationList({ items }: { items: AppNotification[] }) {
  return (
    <ul className="notice-list">
      {items.map((n) => (
        <li key={n.id} className={n.read ? 'notice' : 'notice notice--unread'}>
          <div className="notice__head">
            <strong>{n.title}</strong>
            <Badge tone={TONES[n.level]}>{SOURCES[n.source]}</Badge>
          </div>
          <p>{n.message}</p>
          <span className="muted">{timeAgo(n.createdAt)}</span>
        </li>
      ))}
    </ul>
  );
}
