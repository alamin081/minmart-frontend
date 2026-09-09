/**
 * Users Management — List, search, filter, change role/status
 */
'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable } from '@/components/shared/DataTable';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { SearchInput } from '@/components/shared/SearchInput';
import { Pagination } from '@/components/shared/Pagination';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { userApi } from '@/lib/api';
import { showToast } from '@/lib/utils/toast';
import { getApiErrorMessage } from '@/lib/utils/error';
import type { User } from '@/types/user.types';
import type { UserRole, AccountStatus } from '@/types/api.types';

export default function UsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const [roleDialog, setRoleDialog] = useState<{ user: User; role: UserRole } | null>(null);
  const [statusDialog, setStatusDialog] = useState<{ user: User; status: AccountStatus } | null>(null);
  const [anonymizeDialog, setAnonymizeDialog] = useState<User | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await userApi.getAll({ page, limit: 20, search, role: roleFilter as UserRole || undefined });
      setUsers(Array.isArray(res.data) ? res.data : []);
      setTotalPages(res.meta?.totalPages || 1);
    } catch (e) { showToast.error(getApiErrorMessage(e)); }
    finally { setLoading(false); }
  }, [page, search, roleFilter]);

  useEffect(() => { loadUsers(); }, [loadUsers]);

  const handleRoleChange = async () => {
    if (!roleDialog) return;
    setActionLoading(true);
    try {
      await userApi.updateRole(roleDialog.user.id, { role: roleDialog.role });
      showToast.success(`Role changed to ${roleDialog.role}`);
      setRoleDialog(null);
      loadUsers();
    } catch (e) { showToast.error(getApiErrorMessage(e)); }
    finally { setActionLoading(false); }
  };

  const handleStatusChange = async () => {
    if (!statusDialog) return;
    setActionLoading(true);
    try {
      await userApi.updateStatus(statusDialog.user.id, { status: statusDialog.status });
      showToast.success(`Status changed to ${statusDialog.status}`);
      setStatusDialog(null);
      loadUsers();
    } catch (e) { showToast.error(getApiErrorMessage(e)); }
    finally { setActionLoading(false); }
  };

  const handleAnonymize = async () => {
    if (!anonymizeDialog) return;
    setActionLoading(true);
    try {
      await userApi.anonymizeUser(anonymizeDialog.id);
      showToast.success('User anonymized successfully');
      setAnonymizeDialog(null);
      loadUsers();
    } catch (e) { showToast.error(getApiErrorMessage(e)); }
    finally { setActionLoading(false); }
  };

  const roles: UserRole[] = ['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'DELIVERY_AGENT', 'USER'];
  const statuses: AccountStatus[] = ['ACTIVE', 'INACTIVE', 'SUSPENDED'];

  const columns = [
    { key: 'id', label: 'ID', className: 'w-16' },
    { key: 'full_name', label: 'Name', render: (u: User) => u.full_name || '—' },
    { key: 'phone', label: 'Phone' },
    { key: 'email', label: 'Email', render: (u: User) => u.email || '—' },
    {
      key: 'role', label: 'Role',
      render: (u: User) => (
        <select value={u.role} onChange={(e) => setRoleDialog({ user: u, role: e.target.value as UserRole })}
          className="text-xs border border-gray-300 rounded px-2 py-1 bg-white">
          {roles.map(r => <option key={r} value={r}>{r.replace(/_/g, ' ')}</option>)}
        </select>
      ),
    },
    {
      key: 'status', label: 'Status',
      render: (u: User) => (
        <select value={u.status} onChange={(e) => setStatusDialog({ user: u, status: e.target.value as AccountStatus })}
          className="text-xs border border-gray-300 rounded px-2 py-1 bg-white">
          {statuses.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      ),
    },
    {
      key: 'created_at', label: 'Joined',
      render: (u: User) => new Date(u.created_at).toLocaleDateString(),
    },
    {
      key: 'actions', label: 'Actions',
      render: (u: User) => (
        u.email !== null ? (
          <button
            onClick={() => setAnonymizeDialog(u)}
            className="text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors"
          >
            Anonymize
          </button>
        ) : (
          <span className="text-xs text-gray-400 italic">Anonymized</span>
        )
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="User Management" description="Manage all users, roles, and account statuses"
        breadcrumbs={[{ label: 'Dashboard', href: '/dashboard/super-admin' }, { label: 'Users' }]} />

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <SearchInput placeholder="Search by name, phone, email..." onSearch={(v) => { setSearch(v); setPage(1); }} />
        </div>
        <select value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
          className="px-3 py-2.5 border border-gray-300 rounded-lg text-sm bg-white">
          <option value="">All Roles</option>
          {roles.map(r => <option key={r} value={r}>{r.replace(/_/g, ' ')}</option>)}
        </select>
      </div>

      <DataTable columns={columns} data={users} loading={loading} keyExtractor={(u) => u.id}
        emptyMessage="No users found" />

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      <ConfirmDialog open={!!roleDialog} title="Change User Role"
        message={`Change ${roleDialog?.user.full_name || 'user'}'s role to ${roleDialog?.role?.replace(/_/g, ' ')}?`}
        confirmText="Change Role" variant="warning" loading={actionLoading}
        onConfirm={handleRoleChange} onCancel={() => setRoleDialog(null)} />

      <ConfirmDialog open={!!statusDialog} title="Change Account Status"
        message={`Change ${statusDialog?.user.full_name || 'user'}'s status to ${statusDialog?.status}?`}
        confirmText="Change Status" variant={statusDialog?.status === 'SUSPENDED' ? 'danger' : 'warning'}
        loading={actionLoading} onConfirm={handleStatusChange} onCancel={() => setStatusDialog(null)} />

      <ConfirmDialog open={!!anonymizeDialog} title="⚠️ Anonymize User — Irreversible"
        message={`This will permanently erase all personal data for "${anonymizeDialog?.full_name || 'this user'}" (email, phone, name, avatar). This action CANNOT be undone. Orders and reviews will remain for audit purposes but will show "Deleted User".`}
        confirmText="Anonymize Forever" variant="danger"
        loading={actionLoading} onConfirm={handleAnonymize} onCancel={() => setAnonymizeDialog(null)} />
    </div>
  );
}
