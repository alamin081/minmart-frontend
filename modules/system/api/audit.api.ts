/**
 * Audit API — immutable audit log queries
 */
import apiClient from '@/lib/api/client';
import type { AuditLog, AuditLogResponse, AuditLogFilters } from '../types';

export const auditApi = {
  async getAll(filters: AuditLogFilters = {}): Promise<AuditLogResponse> {
    const r = await apiClient.get('/audit', { params: filters });
    return r.data.data || r.data;
  },
  async getEntityHistory(entityType: string, entityId: number): Promise<AuditLog[]> {
    const r = await apiClient.get(`/audit/${entityType}/${entityId}`);
    return r.data.data || r.data;
  },
};
