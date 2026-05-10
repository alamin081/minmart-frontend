/**
 * Notifications API
 */
import apiClient from './client';
import type { Notification } from '@/types/global.types';

export const notificationApi = {
  async getAll(params?: { page?: number; limit?: number }) {
    const res = await apiClient.get('/notifications', { params });
    const d = res.data;
    return { data: d.data || d, meta: d.meta };
  },

  async getUnreadCount(): Promise<number> {
    const res = await apiClient.get('/notifications/unread-count');
    return res.data.data ?? res.data;
  },

  async markRead(id: number) {
    const res = await apiClient.patch(`/notifications/${id}/read`);
    return res.data.data || res.data;
  },

  async markAllRead() {
    const res = await apiClient.patch('/notifications/read-all');
    return res.data.data || res.data;
  },
};
