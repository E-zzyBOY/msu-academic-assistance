import { apiClient } from './client';
import { AppNotification } from '../types';

export async function registerPushToken(expoPushToken: string, deviceInfo?: string): Promise<void> {
  await apiClient.post('/notifications/register-token', { expoPushToken, deviceInfo });
}

export async function listMyNotifications(): Promise<AppNotification[]> {
  const { data } = await apiClient.get<AppNotification[]>('/notifications');
  return data;
}

export async function markNotificationRead(id: number): Promise<void> {
  await apiClient.patch(`/notifications/${id}/read`);
}
