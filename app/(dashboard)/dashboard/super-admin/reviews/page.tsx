/**
 * Reviews Management — View by product, admin delete
 */
'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable } from '@/components/shared/DataTable';
import { Pagination } from '@/components/shared/Pagination';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { reviewApi } from '@/lib/api';
import { showToast } from '@/lib/utils/toast';
import { getApiErrorMessage } from '@/lib/utils/error';
import type { Review } from '@/types/global.types';

export default function ReviewsPage() {
  const [productId, setProductId] = useState('');
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<Review | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!productId) return;
    setLoading(true); setSearched(true);
    try {
      const res = await reviewApi.getByProduct(Number(productId), { page, limit: 20 });
      setReviews(Array.isArray(res.data) ? res.data : []);
      setTotalPages(res.meta?.totalPages || 1);
    } catch (err) { setReviews([]); showToast.error(getApiErrorMessage(err)); }
    finally { setLoading(false); }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setActionLoading(true);
    try {
      await reviewApi.adminDelete(deleteTarget.id);
      showToast.success('Review deleted');
      setDeleteTarget(null);
      handleSearch();
    } catch (e) { showToast.error(getApiErrorMessage(e)); }
    finally { setActionLoading(false); }
  };

  const stars = (n: number) => '⭐'.repeat(n) + '☆'.repeat(5 - n);

  const columns = [
    { key: 'id', label: 'ID', className: 'w-16' },
    { key: 'user', label: 'User', render: (r: Review) => r.user?.full_name || `User #${r.user_id}` },
    { key: 'rating', label: 'Rating', render: (r: Review) => <span className="text-sm">{stars(r.rating)}</span> },
    { key: 'comment', label: 'Comment', render: (r: Review) => (
      <p className="text-sm text-gray-600 max-w-xs truncate">{r.comment || '—'}</p>
    )},
    { key: 'date', label: 'Date', render: (r: Review) => new Date(r.created_at).toLocaleDateString() },
    { key: 'actions', label: '', render: (r: Review) => (
      <button onClick={(e) => { e.stopPropagation(); setDeleteTarget(r); }}
        className="text-xs px-2 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors">Delete</button>
    )},
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Reviews" description="Manage product reviews"
        breadcrumbs={[{ label: 'Dashboard', href: '/dashboard/super-admin' }, { label: 'Reviews' }]} />

      <form onSubmit={handleSearch} className="flex gap-3 max-w-md">
        <input type="number" value={productId} onChange={(e) => setProductId(e.target.value)}
          placeholder="Enter Product ID" className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        <button type="submit" disabled={loading}
          className="px-6 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors">
          {loading ? 'Loading...' : 'Load Reviews'}
        </button>
      </form>

      {searched && (
        <>
          <DataTable columns={columns} data={reviews} loading={loading} keyExtractor={(r) => r.id} emptyMessage="No reviews for this product" />
          <Pagination page={page} totalPages={totalPages} onPageChange={(p) => { setPage(p); handleSearch(); }} />
        </>
      )}

      <ConfirmDialog open={!!deleteTarget} title="Delete Review"
        message="Are you sure you want to delete this review? This action cannot be undone."
        confirmText="Delete" variant="danger" loading={actionLoading}
        onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} />
    </div>
  );
}
