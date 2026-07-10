/**
 * Admin Banners Management Page
 * Full CRUD list with search, filter, pagination, bulk actions, and reorder.
 */
'use client';

import { useState, useCallback } from 'react';
import {
  usePromoBannersAdmin,
  useDeleteBanner,
  useRestoreBanner,
  useBulkBannerAction,
} from '@/hooks/use-promo-banners';
import type {
  PromoBanner,
  PromoBannerQueryParams,
  PlacementZone,
  BannerTargetType,
  BannerStatus,
} from '@/types/promo-banner.types';
import {
  PLACEMENT_ZONE_LABELS,
  TARGET_TYPE_LABELS,
  PLACEMENT_ZONES,
  TARGET_TYPES,
} from '@/types/promo-banner.types';
import { BannerFormModal } from '@/components/admin/banners/BannerFormModal';
import { env } from '@/config/env';
import {
  Plus, Search, Filter, Trash2, Eye, EyeOff,
  RotateCcw, ChevronLeft, ChevronRight, MoreVertical,
  Edit, Image as ImageIcon, GripVertical,
} from 'lucide-react';

export default function AdminBannersPage() {
  // ─── State ──────────────────────────────────────────────────
  const [params, setParams] = useState<PromoBannerQueryParams>({
    page: 1,
    limit: 10,
    sortBy: 'created_at',
    sortOrder: 'DESC',
  });
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<PromoBanner | null>(null);
  const [searchInput, setSearchInput] = useState('');

  // ─── Queries & Mutations ──────────────────────────────────
  const { data, isLoading, error } = usePromoBannersAdmin(params);
  const deleteMutation = useDeleteBanner();
  const restoreMutation = useRestoreBanner();
  const bulkMutation = useBulkBannerAction();

  const banners = data?.data || [];
  const meta = data?.meta || { total: 0, page: 1, limit: 10, totalPages: 1 };

  // ─── Handlers ─────────────────────────────────────────────
  const handleSearch = useCallback(() => {
    setParams((p) => ({ ...p, search: searchInput || undefined, page: 1 }));
  }, [searchInput]);

  const handleFilterChange = (key: string, value: string) => {
    setParams((p) => ({ ...p, [key]: value || undefined, page: 1 }));
  };

  const handlePageChange = (newPage: number) => {
    setParams((p) => ({ ...p, page: newPage }));
  };

  const handleCreate = () => {
    setEditingBanner(null);
    setModalOpen(true);
  };

  const handleEdit = (banner: PromoBanner) => {
    setEditingBanner(banner);
    setModalOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this banner?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleRestore = (id: number) => {
    restoreMutation.mutate(id);
  };

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === banners.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(banners.map((b) => b.id));
    }
  };

  const handleBulkAction = (action: 'enable' | 'disable' | 'delete') => {
    if (selectedIds.length === 0) return;
    const label = action === 'enable' ? 'enable' : action === 'disable' ? 'disable' : 'delete';
    if (confirm(`Are you sure you want to ${label} ${selectedIds.length} banner(s)?`)) {
      bulkMutation.mutate({ ids: selectedIds, action }, {
        onSuccess: () => setSelectedIds([]),
      });
    }
  };

  const getStatusBadge = (banner: PromoBanner) => {
    if (banner.deleted_at) {
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">Deleted</span>;
    }
    if (!banner.is_active) {
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">Inactive</span>;
    }
    const now = new Date();
    if (banner.start_at && new Date(banner.start_at) > now) {
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">Scheduled</span>;
    }
    if (banner.end_at && new Date(banner.end_at) < now) {
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">Expired</span>;
    }
    return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Active</span>;
  };

  const resolveImageUrl = (banner: PromoBanner) => {
    if (!banner.image_url) return null;
    if (banner.image_url.startsWith('http')) return banner.image_url;
    return `${env.API_BASE_URL.replace('/api/v1', '')}${banner.image_url}`;
  };

  // ─── Render ───────────────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Promo Banners</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage promotional banners for the storefront
          </p>
        </div>
        <button
          onClick={handleCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
        >
          <Plus size={18} />
          Create Banner
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total', value: meta.total, color: 'bg-gray-50 text-gray-700' },
          { label: 'Active', value: banners.filter((b) => b.is_active && !b.deleted_at).length, color: 'bg-green-50 text-green-700' },
          { label: 'Scheduled', value: banners.filter((b) => b.start_at && new Date(b.start_at) > new Date()).length, color: 'bg-blue-50 text-blue-700' },
          { label: 'Inactive', value: banners.filter((b) => !b.is_active && !b.deleted_at).length, color: 'bg-gray-50 text-gray-500' },
        ].map((stat) => (
          <div key={stat.label} className={`${stat.color} rounded-xl p-4`}>
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-sm opacity-75">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="flex-1 relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search heading, CTA text..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>

          {/* Placement Zone Filter */}
          <select
            value={params.placement_zone || ''}
            onChange={(e) => handleFilterChange('placement_zone', e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="">All Zones</option>
            {PLACEMENT_ZONES.map((z) => (
              <option key={z} value={z}>{PLACEMENT_ZONE_LABELS[z]}</option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={params.status || ''}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="scheduled">Scheduled</option>
            <option value="expired">Expired</option>
          </select>

          {/* Target Type Filter */}
          <select
            value={params.target_type || ''}
            onChange={(e) => handleFilterChange('target_type', e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="">All Targets</option>
            {TARGET_TYPES.map((t) => (
              <option key={t} value={t}>{TARGET_TYPE_LABELS[t]}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedIds.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 flex items-center gap-3">
          <span className="text-sm font-medium text-blue-800">
            {selectedIds.length} selected
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => handleBulkAction('enable')}
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs font-medium hover:bg-green-700 transition-colors"
            >
              <Eye size={14} /> Enable
            </button>
            <button
              onClick={() => handleBulkAction('disable')}
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-gray-600 text-white rounded-lg text-xs font-medium hover:bg-gray-700 transition-colors"
            >
              <EyeOff size={14} /> Disable
            </button>
            <button
              onClick={() => handleBulkAction('delete')}
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-600 text-white rounded-lg text-xs font-medium hover:bg-red-700 transition-colors"
            >
              <Trash2 size={14} /> Delete
            </button>
          </div>
        </div>
      )}

      {/* Banner List Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-gray-500">
            <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-3"></div>
            Loading banners...
          </div>
        ) : error ? (
          <div className="p-12 text-center text-red-500">Failed to load banners</div>
        ) : banners.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <ImageIcon size={48} className="mx-auto mb-3 opacity-30" />
            <p className="font-medium">No banners found</p>
            <p className="text-sm mt-1">Create your first banner to get started</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-4 py-3 text-left">
                    <input
                      type="checkbox"
                      checked={selectedIds.length === banners.length && banners.length > 0}
                      onChange={toggleSelectAll}
                      className="rounded border-gray-300"
                      aria-label="Select all banners"
                    />
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Image</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Heading</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Zone</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Target</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Order</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {banners.map((banner) => {
                  const imgUrl = resolveImageUrl(banner);
                  return (
                    <tr
                      key={banner.id}
                      className={`hover:bg-gray-50 transition-colors ${banner.deleted_at ? 'opacity-50' : ''}`}
                    >
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(banner.id)}
                          onChange={() => toggleSelect(banner.id)}
                          className="rounded border-gray-300"
                          aria-label={`Select banner ${banner.id}`}
                        />
                      </td>
                      <td className="px-4 py-3">
                        {imgUrl ? (
                          <img
                            src={imgUrl}
                            alt={banner.alt_text || banner.heading || 'Banner'}
                            className="w-20 h-12 object-cover rounded-lg border border-gray-200"
                          />
                        ) : (
                          <div className="w-20 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                            <ImageIcon size={16} className="text-gray-400" />
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm font-medium text-gray-900 truncate max-w-[200px]">
                          {banner.heading || '(No heading)'}
                        </p>
                        {banner.sub_heading && (
                          <p className="text-xs text-gray-500 truncate max-w-[200px]">
                            {banner.sub_heading}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-purple-50 text-purple-700">
                          {PLACEMENT_ZONE_LABELS[banner.placement_zone] || banner.placement_zone}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm text-gray-600">
                          {TARGET_TYPE_LABELS[banner.target_type] || banner.target_type}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {getStatusBadge(banner)}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {banner.sort_order}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleEdit(banner)}
                            className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Edit banner"
                            aria-label="Edit banner"
                          >
                            <Edit size={16} />
                          </button>
                          {banner.deleted_at ? (
                            <button
                              onClick={() => handleRestore(banner.id)}
                              className="p-1.5 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                              title="Restore banner"
                              aria-label="Restore banner"
                            >
                              <RotateCcw size={16} />
                            </button>
                          ) : (
                            <button
                              onClick={() => handleDelete(banner.id)}
                              className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete banner"
                              aria-label="Delete banner"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {meta.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 bg-gray-50">
            <p className="text-sm text-gray-600">
              Showing {((meta.page - 1) * meta.limit) + 1} to {Math.min(meta.page * meta.limit, meta.total)} of {meta.total}
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => handlePageChange(meta.page - 1)}
                disabled={meta.page <= 1}
                className="p-1.5 rounded-lg text-gray-600 hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                aria-label="Previous page"
              >
                <ChevronLeft size={18} />
              </button>
              {Array.from({ length: Math.min(meta.totalPages, 5) }, (_, i) => {
                const pageNum = i + 1;
                return (
                  <button
                    key={pageNum}
                    onClick={() => handlePageChange(pageNum)}
                    className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                      meta.page === pageNum
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
              <button
                onClick={() => handlePageChange(meta.page + 1)}
                disabled={meta.page >= meta.totalPages}
                className="p-1.5 rounded-lg text-gray-600 hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                aria-label="Next page"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {modalOpen && (
        <BannerFormModal
          banner={editingBanner}
          onClose={() => {
            setModalOpen(false);
            setEditingBanner(null);
          }}
        />
      )}
    </div>
  );
}
