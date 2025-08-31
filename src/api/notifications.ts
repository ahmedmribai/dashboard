import { Notification } from '../types';
import { useDashboardStore } from '../stores/dashboardStore';

export async function listNotifications(): Promise<Notification[]> {
  const { notifications, fetchDashboardData } = useDashboardStore.getState();
  if (!notifications.length) await fetchDashboardData();
  return useDashboardStore.getState().notifications;
}

export async function markAsRead(id: string): Promise<void> {
  useDashboardStore.getState().markNotificationAsRead(id);
}

export async function deleteOne(id: string): Promise<void> {
  useDashboardStore.getState().deleteNotification(id);
}

export async function markAllAsRead(): Promise<void> {
  const { notifications, markNotificationAsRead } = useDashboardStore.getState();
  notifications.forEach(n => markNotificationAsRead(n.id));
}
