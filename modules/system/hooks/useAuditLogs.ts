'use client';
import { useQuery } from '@tanstack/react-query';
import { auditApi } from '../api';
import type { AuditLogFilters } from '../types';

export function useAuditLogs(filters: AuditLogFilters) {
  return useQuery({
    queryKey: ['auditLogs', filters],
    queryFn: () => auditApi.getAll(filters),
    staleTime: 30_000,
    placeholderData: (prev) => prev,
  });
}

export function useEntityHistory(entityType: string | null, entityId: number | null) {
  return useQuery({
    queryKey: ['auditLogs', 'entity', entityType, entityId],
    queryFn: () => auditApi.getEntityHistory(entityType!, entityId!),
    enabled: !!entityType && !!entityId,
  });
}
