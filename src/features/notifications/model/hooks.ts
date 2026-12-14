import { useCallback, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useAppDispatch } from '@/shared/hooks/useAppDispatch';
import { fetchNotifications, markRead, notificationsActions, selectAllNotifications, selectNotificationsRequest, selectUnreadCount, type NotificationsRootState } from './notificationsSlice';

export function useUnreadCount(): number {
  return useSelector((s: NotificationsRootState) => selectUnreadCount(s));
}

/** Loads the history once and exposes actions for the notifications screen. */
export function useNotifications() {
  const dispatch = useAppDispatch();
  const items = useSelector((s: NotificationsRootState) => selectAllNotifications(s));
  const request = useSelector((s: NotificationsRootState) => selectNotificationsRequest(s));
  const reload = useCallback(() => { void dispatch(fetchNotifications()); }, [dispatch]);
  useEffect(() => { reload(); }, [reload]);

  const markAllRead = useCallback(() => {
    const ids = items.filter((n) => !n.read).map((n) => n.id);
    if (ids.length > 0) void dispatch(markRead(ids));
  }, [dispatch, items]);
  const clear = useCallback(() => { dispatch(notificationsActions.cleared()); }, [dispatch]);
  return { items, request, hasData: items.length > 0, reload, markAllRead, clear };
}

/** Used by the app shell so that the unread badge is populated right after sign-in. */
export function useNotificationsBootstrap() {
  const dispatch = useAppDispatch();
  useEffect(() => { void dispatch(fetchNotifications()); }, [dispatch]);
}
