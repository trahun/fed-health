export type NotificationLevel = 'info' | 'success' | 'warning' | 'error';
export type NotificationSource = 'experiments' | 'nodes' | 'system';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  level: NotificationLevel;
  source: NotificationSource;
  createdAt: string;
  read: boolean;
}

export interface NotificationsApi {
  list(): Promise<AppNotification[]>;
  markRead(ids: string[]): Promise<void>;
}

export type NotificationsServices = { notifications: NotificationsApi };
