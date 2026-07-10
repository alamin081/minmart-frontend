'use client';

import { useState, useEffect } from 'react';
import { RoleGuard } from '@/lib/auth/role-guard';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable } from '@/components/shared/DataTable';
import { segmentApi, type UserSegment } from '@/lib/api/segment.api';
import { showToast } from '@/lib/utils/toast';
import { getApiErrorMessage } from '@/lib/utils/error';
import { ExternalLink, Check, X } from 'lucide-react';

export default function UserSegmentsVerificationPage() {
  const [requests, setRequests] = useState<UserSegment[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const loadRequests = async () => {
    setLoading(true);
    try {
      const data = await segmentApi.getPendingRequests();
      setRequests(Array.isArray(data) ? data : []);
    } catch (err) {
      showToast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleAction = async (id: number, approve: boolean) => {
    setActionLoading(true);
    try {
      await segmentApi.verifyRequest(id, approve);
      showToast.success(approve ? 'Request approved and verified' : 'Request rejected and removed');
      loadRequests();
    } catch (err) {
      showToast.error(getApiErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  const columns = [
    {
      key: 'user',
      label: 'User Details',
      render: (r: UserSegment) => (
        <div className="space-y-0.5">
          <span className="font-semibold text-gray-800 block">{r.user?.full_name || 'No Name'}</span>
          <span className="text-gray-500 text-xs block">{r.user?.email}</span>
          <span className="text-gray-500 text-xs block">{r.user?.phone}</span>
        </div>
      ),
    },
    {
      key: 'type',
      label: 'Requested Segment',
      render: (r: UserSegment) => (
        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-violet-50 text-violet-700 border border-violet-100 uppercase tracking-wide">
          {r.segment_type}
        </span>
      ),
    },
    {
      key: 'document',
      label: 'ID Card Document',
      render: (r: UserSegment) => (
        <a
          href={r.document_url || '#'}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800 underline"
        >
          View Verification Proof
          <ExternalLink size={12} />
        </a>
      ),
    },
    {
      key: 'submitted',
      label: 'Submitted At',
      render: (r: UserSegment) => new Date(r.created_at).toLocaleString(),
    },
    {
      key: 'actions',
      label: 'Verification Actions',
      render: (r: UserSegment) => (
        <div className="flex gap-2">
          <button
            onClick={() => handleAction(r.id, true)}
            disabled={actionLoading}
            className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded text-xs font-bold transition-all"
          >
            <Check size={12} strokeWidth={3} />
            Verify
          </button>
          <button
            onClick={() => handleAction(r.id, false)}
            disabled={actionLoading}
            className="flex items-center gap-1 px-3 py-1.5 bg-red-100 hover:bg-red-200 disabled:opacity-50 text-red-700 rounded text-xs font-bold transition-all"
          >
            <X size={12} strokeWidth={3} />
            Reject
          </button>
        </div>
      ),
    },
  ];

  return (
    <RoleGuard allowedRoles={['ADMIN', 'SUPER_ADMIN', 'MANAGER']}>
      <div className="space-y-6">
        <PageHeader
          title="User Segment Verification"
          description="Review and approve targeted discount segment membership requests"
          breadcrumbs={[{ label: 'Dashboard', href: '/dashboard/admin' }, { label: 'Segment Verification' }]}
        />

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <DataTable
            columns={columns}
            data={requests}
            loading={loading}
            keyExtractor={(r) => r.id}
            emptyMessage="No pending verification requests at this moment."
          />
        </div>
      </div>
    </RoleGuard>
  );
}
