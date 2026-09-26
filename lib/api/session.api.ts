/**
 * Sessions API — Super-Admin session management
 */
import apiClient from './client';

export interface SessionItem {
  id: string;
  user_id: number;
  device_info: string | null;
  ip_address: string | null;
  expires_at: string;
  last_active_at: string | null;
  is_active: boolean;
  created_at: string;
  user?: {
    id: number;
    full_name: string;
    phone: string;
    role: string;
  };
}

export const sessionApi = {
  /** List all sessions (super-admin) */
  async getAll(params?: { page?: number; limit?: number; userId?: number; search?: string }) {
    const res = await apiClient.get('/sessions/admin', { params });
    const d = res.data;
    return { data: d.data || d, meta: d.meta };
  },

  /** List own sessions */
  async getMySessions() {
    const res = await apiClient.get('/sessions/my');
    return res.data.data || res.data;
  },

  /** Revoke a single session (super-admin) */
  async revokeSession(sessionId: string) {
    const res = await apiClient.delete(`/sessions/admin/${sessionId}`);
    return res.data;
  },

  /** Revoke ALL sessions for a user (super-admin) */
  async revokeAllUserSessions(userId: number) {
    const res = await apiClient.delete(`/sessions/admin/user/${userId}`);
    return res.data;
  },

  /** Revoke own session */
  async revokeMySession(sessionId: string) {
    const res = await apiClient.delete(`/sessions/my/${sessionId}`);
    return res.data;
  },
};
