/**
 * Sessions Management — Super-Admin: View and revoke user sessions
 */
'use client';

import { useEffect, useState, useCallback } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable } from '@/components/shared/DataTable';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { SearchInput } from '@/components/shared/SearchInput';
import { Pagination } from '@/components/shared/Pagination';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { sessionApi, type SessionItem } from '@/lib/api/session.api';
import { showToast } from '@/lib/utils/toast';
import { getApiErrorMessage } from '@/lib/utils/error';

export default function SessionsPage() {
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');

  const [revokeDialog, setRevokeDialog] = useState<SessionItem | null>(null);
  const [revokeAllDialog, setRevokeAllDialog] = useState<{ userId: number; userName: string } | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const loadSessions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await sessionApi.getAll({ page, limit: 20, search: search || undefined });
      setSessions(Array.isArray(res.data) ? res.data : []);
      setTotalPages(res.meta?.totalPages || 1);
    } catch (e) { showToast.error(getApiErrorMessage(e)); }
    finally { setLoading(false); }
  }, [page, search]);

  useEffect(() => { loadSessions(); }, [loadSessions]);

  const handleRevokeSession = async () => {
    if (!revokeDialog) return;
    setActionLoading(true);
    try {
      await sessionApi.revokeSession(revokeDialog.id);
      showToast.success('Session revoked successfully');
      setRevokeDialog(null);
      loadSessions();
    } catch (e) { showToast.error(getApiErrorMessage(e)); }
    finally { setActionLoading(false); }
  };

  const handleRevokeAll = async () => {
    if (!revokeAllDialog) return;
    setActionLoading(true);
    try {
      await sessionApi.revokeAllUserSessions(revokeAllDialog.userId);
      showToast.success(`All sessions revoked for ${revokeAllDialog.userName}`);
      setRevokeAllDialog(null);
      loadSessions();
    } catch (e) { showToast.error(getApiErrorMessage(e)); }
    finally { setActionLoading(false); }
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleString('en-US', {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  };

  const isExpired = (dateStr: string) => new Date(dateStr) < new Date();

  const columns = [
    {
      key: 'user',
      label: 'User',
      render: (session: SessionItem) => (
        <div>
          <div className="font-medium text-gray-900">{session.user?.full_name || `User #${session.user_id}`}</div>
          <div className="text-xs text-gray-500">{session.user?.phone || ''}</div>
        </div>
      ),
    },
    {
      key: 'device_info',
      label: 'Device',
      render: (session: SessionItem) => (
        <span className="text-sm text-gray-700">{session.device_info || 'Unknown'}</span>
      ),
    },
    {
      key: 'ip_address',
      label: 'IP Address',
      render: (session: SessionItem) => (
        <code className="text-xs bg-gray-100 px-2 py-0.5 rounded">{session.ip_address || '—'}</code>
      ),
    },
    {
      key: 'created_at',
      label: 'Login Time',
      render: (session: SessionItem) => (
        <span className="text-sm text-gray-600">{formatDate(session.created_at)}</span>
      ),
    },
    {
      key: 'last_active_at',
      label: 'Last Active',
      render: (session: SessionItem) => (
        <span className="text-sm text-gray-600">{formatDate(session.last_active_at)}</span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (session: SessionItem) => {
        if (!session.is_active) return <StatusBadge status="INACTIVE" />;
        if (isExpired(session.expires_at)) return <StatusBadge status="EXPIRED" />;
        return <StatusBadge status="ACTIVE" />;
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (session: SessionItem) => (
        <div className="flex gap-2">
          {session.is_active && !isExpired(session.expires_at) && (
            <button
              onClick={() => setRevokeDialog(session)}
              className="text-xs px-2 py-1 text-red-600 hover:bg-red-50 rounded border border-red-200"
            >
              Revoke
            </button>
          )}
          <button
            onClick={() => setRevokeAllDialog({
              userId: session.user_id,
              userName: session.user?.full_name || `User #${session.user_id}`,
            })}
            className="text-xs px-2 py-1 text-orange-600 hover:bg-orange-50 rounded border border-orange-200"
          >
            Revoke All
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Session Management"
        description="Monitor and manage active user sessions across all devices"
      />

      <div className="flex items-center gap-4">
        <SearchInput
          value={search}
          onSearch={setSearch}
          placeholder="Search by user name or phone..."
        />
      </div>

      <DataTable
        columns={columns}
        data={sessions}
        loading={loading}
        emptyMessage="No sessions found"
      />

      <Pagination
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
      />

      {/* Revoke Single Session Dialog */}
      <ConfirmDialog
        open={!!revokeDialog}
        onCancel={() => setRevokeDialog(null)}
        onConfirm={handleRevokeSession}
        title="Revoke Session"
        message={`Are you sure you want to revoke this session for ${revokeDialog?.user?.full_name || 'this user'}? They will be logged out from this device immediately.`}
        confirmText="Revoke Session"
        variant="danger"
        loading={actionLoading}
      />

      {/* Revoke All Sessions Dialog */}
      <ConfirmDialog
        open={!!revokeAllDialog}
        onCancel={() => setRevokeAllDialog(null)}
        onConfirm={handleRevokeAll}
        title="Revoke All Sessions"
        message={`Are you sure you want to revoke ALL sessions for ${revokeAllDialog?.userName}? They will be logged out from ALL devices immediately.`}
        confirmText="Revoke All Sessions"
        variant="danger"
        loading={actionLoading}
      />
    </div>
  );
}
