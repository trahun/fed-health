import { AsyncBoundary } from '@/shared/ui/AsyncBoundary';
import { PageHeader } from '@/shared/ui/primitives';
import { NotificationList } from '../components/NotificationList';
import { useNotifications } from '../model/hooks';

export default function NotificationsPage() {
  const { items, request, hasData, reload, markAllRead, clear } = useNotifications();
  return (
    <>
      <PageHeader
        title="Notifications"
        subtitle="Events from experiments, hospital nodes and the platform."
        actions={<><button type="button" className="btn" onClick={markAllRead}>Mark all as read</button><button type="button" className="btn" onClick={clear}>Clear list</button></>}
      />
      <AsyncBoundary request={request} hasData={hasData} onRetry={reload} isEmpty={items.length === 0} emptyTitle="You are all caught up" emptyHint="New events will appear here as training progresses.">
        <NotificationList items={items} />
      </AsyncBoundary>
    </>
  );
}
