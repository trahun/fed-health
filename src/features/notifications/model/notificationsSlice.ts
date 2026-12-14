import { createEntityAdapter, createSelector, createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';
import { createApiThunkFactory } from '@/shared/lib/asyncThunk';
import { failed, idle, pending, succeeded, type RequestState } from '@/shared/lib/request';
import type { AppNotification, NotificationsServices } from '../api/notifications.api';

const createApiThunk = createApiThunkFactory<NotificationsServices>();
export const fetchNotifications = createApiThunk<AppNotification[]>('notifications/fetch', (_, { notifications }) => notifications.list());
export const markRead = createApiThunk<void, string[]>('notifications/markRead', (ids, { notifications }) => notifications.markRead(ids));

const adapter = createEntityAdapter<AppNotification>({ sortComparer: (a, b) => b.createdAt.localeCompare(a.createdAt) });

export type NewNotification = Pick<AppNotification, 'title' | 'message' | 'level' | 'source'>;

const slice = createSlice({
  name: 'notifications',
  initialState: adapter.getInitialState({ request: idle() as RequestState }),
  reducers: {
    /** Other features publish events through this action (see app/listeners.ts). */
    pushed: {
      reducer(state, action: PayloadAction<AppNotification>) { adapter.addOne(state, action.payload); },
      prepare(notification: NewNotification) {
        return { payload: { ...notification, id: nanoid(), createdAt: new Date().toISOString(), read: false } };
      },
    },
    cleared: (state) => { adapter.removeAll(state); },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (s) => { if (s.request.status !== 'succeeded') s.request = pending(); })
      .addCase(fetchNotifications.fulfilled, (s, a) => { adapter.upsertMany(s, a.payload); s.request = succeeded(); })
      .addCase(fetchNotifications.rejected, (s, a) => { s.request = failed(a.payload ?? a.error.message); })
      // Optimistic: items are marked as read immediately; the server call only persists it.
      .addCase(markRead.pending, (s, a) => {
        adapter.updateMany(s, a.meta.arg.map((id) => ({ id, changes: { read: true } })));
      });
  },
});

export const notificationsActions = slice.actions;
export const notificationsReducer = slice.reducer;
export type NotificationsRootState = { notifications: ReturnType<typeof notificationsReducer> };

const selectors = adapter.getSelectors((s: NotificationsRootState) => s.notifications);
export const selectAllNotifications = selectors.selectAll;
export const selectNotificationsRequest = (s: NotificationsRootState) => s.notifications.request;
export const selectUnreadCount = createSelector(selectAllNotifications, (list) => list.filter((n) => !n.read).length);
