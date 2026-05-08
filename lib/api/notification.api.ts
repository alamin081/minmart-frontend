/**
 * ============================================================
 * Notification API — Read, Unread Count, Mark All
 * ============================================================
 */

import apiClient from './client';

// ──────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────

export interface Notification {
  id: number;
  userId: number;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface UnreadCount {
  count: number;
}

// ──────────────────────────────────────────────
// API Functions
// ──────────────────────────────────────────────

export const notificationApi = {
  async getAll(): Promise<Notification[]> {
    const res = await apiClient.get('/notifications');
    return res.data;
  },

  async getUnreadCount(): Promise<UnreadCount> {
    const res = await apiClient.get('/notifications/unread-count');
    return res.data;
  },

  async markAsRead(id: number | string): Promise<void> {
    await apiClient.patch(`/notifications/${id}/read`);
  },

  async markAllAsRead(): Promise<void> {
    await apiClient.patch('/notifications/read-all');
  },
};
