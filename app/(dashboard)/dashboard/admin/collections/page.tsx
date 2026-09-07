/**
 * Admin Collections Page — List, create, edit, delete, refresh collections
 */
'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Plus, Search, Edit, Trash2, Eye, LayoutGrid,
  RefreshCw, Zap, Hand, Loader2, X, Save, ChevronDown, Home, Upload,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { CollectionRulesBuilder } from '@/components/admin/collections/CollectionRulesBuilder';
import { CollectionProductManager } from '@/components/admin/collections/CollectionProductManager';
import {
  useCollectionsAdmin,
  useCreateCollection,
  useUpdateCollection,
  useDeleteCollection,
  useRefreshCollection,
} from '@/hooks/use-collections';
import { useCategories } from '@/modules/catalog/hooks';
import { collectionApi } from '@/lib/api/collection.api';
import type { CreateCollectionRequest, CollectionRules, Collection } from '@/lib/api/collection.api';
import { useQueryClient } from '@tanstack/react-query';

const API_BASE = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3000/api/v1';

/** Always use the backend proxy endpoint for collection images.
 *  The proxy generates pre-signed URLs for S3 (private bucket) and
 *  redirects to internal routes for DATABASE provider. */
const getCollectionImageUrl = (colId: number) =>
  `${API_BASE}/collections/${colId}/image/raw?v=${Date.now()}`;

/** Legacy helper for blob previews (local file picks before upload) */
const getImageUrl = (url: string | null | undefined) => {
  if (!url) return '';
  if (url.startsWith('blob:')) return url;
  // All other URLs should go through proxy — this is only used as fallback
  if (url.startsWith('http')) return url;
  const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1';
  if (url.startsWith('/api/v1')) return `http://localhost:3000${url}`;
  if (url.startsWith('/collections')) return `${base}${url}/raw?v=${Date.now()}`;
  return `${base}${url}`;
};

type ModalMode = 'create' | 'edit' | null;

export default function AdminCollectionsPage() {
  const { data: collections = [], isLoading: loading, error } = useCollectionsAdmin();
  const { data: categoriesData } = useCategories();
  const createMutation = useCreateCollection();
  const updateMutation = useUpdateCollection();
  const deleteMutation = useDeleteCollection();
  const refreshMutation = useRefreshCollection();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'' | 'manual' | 'auto'>('');
  const [deleteTarget, setDeleteTarget] = useState<Collection | null>(null);
  const [refreshingId, setRefreshingId] = useState<number | null>(null);
  const [modal, setModal] = useState<ModalMode>(null);
  const [editCollection, setEditCollection] = useState<Collection | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Form state
  const [form, setForm] = useState<CreateCollectionRequest>({
    name: '',
    slug: '',
    description: '',
    type: 'manual',
    rules: undefined,
    image_url: '',
    is_active: true,
    is_featured: false,
    display_order: 0,
  });

  // Categories for RulesBuilder
  const categories = (categoriesData || []).map((c: any) => ({ id: c.id, name: c.name }));

  const filtered = collections
    .filter((c) => !search || c.name.toLowerCase().includes(search.toLowerCase()))
    .filter((c) => !typeFilter || c.type === typeFilter)
    .sort((a, b) => a.display_order - b.display_order);

  const openCreate = () => {
    setForm({
      name: '', slug: '', description: '', type: 'manual',
      rules: undefined, image_url: '', is_active: true, is_featured: false, display_order: 0,
    });
    setEditCollection(null);
    setImageFile(null);
    setImagePreview(null);
    setModal('create');
  };

  const openEdit = (col: Collection) => {
    setForm({
      name: col.name,
      slug: col.slug,
      description: col.description || '',
      type: col.type,
      rules: col.rules,
      image_url: col.image_url || '',
      is_active: col.is_active,
      is_featured: col.is_featured,
      display_order: col.display_order,
    });
    setEditCollection(col);
    setImageFile(null);
    setImagePreview(col.image_url || null);
    setModal('edit');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let savedCollection: Collection | undefined;
      if (modal === 'create') {
        savedCollection = await createMutation.mutateAsync(form);
      } else if (modal === 'edit' && editCollection) {
        savedCollection = await updateMutation.mutateAsync({ id: editCollection.id, data: form });
      }

      if (imageFile && savedCollection) {
        setUploadingImage(true);
        try {
          await collectionApi.uploadImage(savedCollection.id, imageFile);
          toast.success('Image uploaded successfully');
        } catch (err: any) {
          toast.error(err.response?.data?.message || 'Failed to upload image');
        } finally {
          setUploadingImage(false);
        }
      } else if (modal === 'edit' && editCollection?.image_url && !imagePreview && savedCollection) {
        try {
          await collectionApi.removeImage(savedCollection.id);
          toast.success('Image removed successfully');
        } catch (err: any) {
          toast.error('Failed to remove image');
        }
      }

      // Invalidate cache to refresh list without hard page reload
      queryClient.invalidateQueries({ queryKey: ['collections'] });
      setModal(null);
    } catch (err: any) {
      // toast already handled by mutation hooks
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      setDeleteTarget(null);
    } catch (err: any) {
      // toast already handled by mutation hooks
    }
  };

  const handleRefresh = async (id: number) => {
    setRefreshingId(id);
    try {
      await refreshMutation.mutateAsync(id);
    } catch (err: any) {
      // toast already handled by mutation hooks
    }
    setRefreshingId(null);
  };

  const handleToggleFeatured = async (col: Collection) => {
    try {
      await updateMutation.mutateAsync({
        id: col.id,
        data: { is_featured: !col.is_featured },
      });
    } catch (err: any) {
      // toast already handled by mutation hooks
    }
  };

  const isMutating = createMutation.isPending || updateMutation.isPending || deleteMutation.isPending || uploadingImage;

  const inputClass =
    'w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition-all';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-200">
              <LayoutGrid className="text-white" size={22} />
            </div>
            Collections
          </h1>
          <p className="text-sm text-gray-400 mt-1 ml-[52px]">
            {collections.length} collections · Manual + Auto
          </p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl text-sm font-bold hover:from-violet-700 hover:to-purple-700 transition-all shadow-lg shadow-violet-200"
        >
          <Plus size={18} />
          New Collection
        </button>
      </div>

      {/* Hint */}
      <div className="bg-violet-50 border border-violet-100 rounded-xl px-4 py-3 text-xs text-violet-700">
        <Home size={14} className="inline mr-1.5 -mt-0.5" />
        Collections marked as <strong>&quot;Featured&quot;</strong> will appear on the homepage. Use <strong>display_order</strong> to control the sequence.
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search collections..."
            className="w-full pl-11 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-violet-300 focus:ring-2 focus:ring-violet-100 transition-all placeholder:text-gray-300"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as '' | 'manual' | 'auto')}
          className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:border-violet-300 appearance-none cursor-pointer"
        >
          <option value="">All Types</option>
          <option value="manual">Manual</option>
          <option value="auto">Auto</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">Collection</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">Type</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">Products</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">Homepage</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">Order</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">Status</th>
              <th className="text-right text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="border-b border-gray-50 animate-pulse">
                  <td className="px-5 py-4"><div className="h-4 bg-gray-100 rounded w-40" /></td>
                  <td className="px-5 py-4"><div className="h-5 bg-gray-100 rounded-full w-16" /></td>
                  <td className="px-5 py-4"><div className="h-4 bg-gray-100 rounded w-8" /></td>
                  <td className="px-5 py-4"><div className="h-4 bg-gray-100 rounded w-20" /></td>
                  <td className="px-5 py-4"><div className="h-4 bg-gray-100 rounded w-8" /></td>
                  <td className="px-5 py-4"><div className="h-5 bg-gray-100 rounded-full w-16" /></td>
                  <td className="px-5 py-4"><div className="h-3 bg-gray-100 rounded w-20 ml-auto" /></td>
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-16">
                  <LayoutGrid className="mx-auto text-gray-200 mb-3" size={32} />
                  <p className="text-sm font-semibold text-gray-500">No collections found</p>
                  <p className="text-xs text-gray-400 mt-1">Create your first collection to get started</p>
                </td>
              </tr>
            ) : (
              filtered.map((col) => (
                <>
                  <tr
                    key={col.id}
                    className="border-b border-gray-50 hover:bg-violet-50/30 transition-colors"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gray-100 overflow-hidden flex-shrink-0 border border-gray-200">
                          {col.image_url ? (
                            <img src={getCollectionImageUrl(col.id)} alt={col.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <LayoutGrid className="text-gray-300" size={16} />
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-800">{col.name}</p>
                          <p className="text-[11px] text-gray-400">/{col.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                        col.type === 'auto'
                          ? 'bg-blue-50 text-blue-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}>
                        {col.type === 'auto' ? <Zap size={10} /> : <Hand size={10} />}
                        {col.type === 'auto' ? 'Auto' : 'Manual'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-sm font-semibold text-violet-600">
                        {col.collection_products?.length || 0}
                      </span>
                    </td>
                    {/* Homepage (Featured toggle) */}
                    <td className="px-5 py-4">
                      <button
                        onClick={() => handleToggleFeatured(col)}
                        className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full transition-all cursor-pointer ${
                          col.is_featured
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                            : 'bg-gray-50 text-gray-400 border border-gray-200 hover:bg-gray-100'
                        }`}
                      >
                        <Home size={10} />
                        {col.is_featured ? 'On Homepage' : 'Hidden'}
                      </button>
                    </td>
                    {/* Display Order */}
                    <td className="px-5 py-4">
                      <span className="text-xs font-mono text-gray-500 bg-gray-50 px-2 py-1 rounded">
                        {col.display_order}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                        col.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-500'
                      }`}>
                        {col.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        {col.type === 'auto' && (
                          <button
                            onClick={() => handleRefresh(col.id)}
                            disabled={refreshingId === col.id}
                            className="p-2 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-600 transition-colors disabled:opacity-50"
                            title="Refresh auto collection"
                          >
                            <RefreshCw size={16} className={refreshingId === col.id ? 'animate-spin' : ''} />
                          </button>
                        )}
                        {col.type === 'manual' && (
                          <button
                            onClick={() => setExpandedId(expandedId === col.id ? null : col.id)}
                            className="p-2 rounded-lg hover:bg-violet-50 text-gray-400 hover:text-violet-600 transition-colors"
                            title="Manage products"
                          >
                            <ChevronDown
                              size={16}
                              className={`transition-transform ${expandedId === col.id ? 'rotate-180' : ''}`}
                            />
                          </button>
                        )}
                        <Link
                          href={`/collections/${col.slug}`}
                          className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-blue-600 transition-colors"
                        >
                          <Eye size={16} />
                        </Link>
                        <button
                          onClick={() => openEdit(col)}
                          className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-emerald-600 transition-colors"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(col)}
                          className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-red-600 transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                  {/* Expanded product manager for manual collections */}
                  {expandedId === col.id && col.type === 'manual' && (
                    <tr key={`${col.id}-products`}>
                      <td colSpan={7} className="px-5 py-4 bg-gray-50/50">
                        <CollectionProductManager
                          collectionId={col.id}
                          products={(col.collection_products || []).map((cp) => ({
                            product_id: cp.product?.id,
                            display_order: cp.display_order,
                            product: cp.product,
                          }))}
                          onUpdate={() => {}}
                        />
                      </td>
                    </tr>
                  )}
                </>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create/Edit Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white rounded-t-2xl z-10">
              <h2 className="text-lg font-bold text-gray-900">
                {modal === 'create' ? 'New Collection' : 'Edit Collection'}
              </h2>
              <button onClick={() => setModal(null)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <X size={18} className="text-gray-400" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {/* Name */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Name <span className="text-red-500">*</span>
                </label>
                <input
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="e.g., Summer Essentials"
                  required
                  className={inputClass}
                />
              </div>

              {/* Slug */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Slug</label>
                <input
                  value={form.slug}
                  onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                  placeholder="auto-generated if blank"
                  className={inputClass}
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  rows={2}
                  placeholder="Brief description..."
                  className={`${inputClass} resize-none`}
                />
              </div>

              {/* Type */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Type</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, type: 'manual' }))}
                    disabled={isMutating}
                    className={`flex items-center gap-2 p-3 rounded-xl border-2 transition-all ${
                      form.type === 'manual'
                        ? 'border-amber-400 bg-amber-50'
                        : 'border-gray-100 bg-gray-50/50 hover:border-gray-200'
                    }`}
                  >
                    <Hand size={16} className={form.type === 'manual' ? 'text-amber-600' : 'text-gray-400'} />
                    <span className={`text-sm font-semibold ${form.type === 'manual' ? 'text-amber-800' : 'text-gray-500'}`}>
                      Manual
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, type: 'auto', rules: f.rules || { filters: { tags: [], tagMatch: 'any', categories: [], inStock: false }, sort: { field: 'createdAt', order: 'DESC' }, limit: 50 } }))}
                    disabled={isMutating}
                    className={`flex items-center gap-2 p-3 rounded-xl border-2 transition-all ${
                      form.type === 'auto'
                        ? 'border-blue-400 bg-blue-50'
                        : 'border-gray-100 bg-gray-50/50 hover:border-gray-200'
                    }`}
                  >
                    <Zap size={16} className={form.type === 'auto' ? 'text-blue-600' : 'text-gray-400'} />
                    <span className={`text-sm font-semibold ${form.type === 'auto' ? 'text-blue-800' : 'text-gray-500'}`}>
                      Auto
                    </span>
                  </button>
                </div>
              </div>

              {/* Rules (auto only) */}
              {form.type === 'auto' && (
                <div className="border border-blue-100 rounded-xl p-4 bg-blue-50/30">
                  <CollectionRulesBuilder
                    value={form.rules}
                    onChange={(rules) => setForm((f) => ({ ...f, rules }))}
                    categories={categories}
                  />
                </div>
              )}

              {/* Image Upload */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Banner Image</label>
                {imagePreview ? (
                  <div className="relative w-full h-40 rounded-xl border border-gray-200 overflow-hidden group bg-gray-50">
                    <img 
                      src={getImageUrl(imagePreview)} 
                      alt="Preview" 
                      className="w-full h-full object-cover" 
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                      <button
                        type="button"
                        onClick={() => {
                          setImageFile(null);
                          setImagePreview(null);
                        }}
                        className="flex items-center gap-2 px-4 py-2 bg-white text-red-600 rounded-lg hover:bg-red-50 transition-colors shadow-lg font-medium text-sm"
                      >
                        <Trash2 size={16} />
                        Remove Image
                      </button>
                    </div>
                  </div>
                ) : (
                  <div 
                    className={`relative w-full border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center transition-colors ${
                      isDragging ? 'border-violet-500 bg-violet-50' : 'border-violet-200 bg-white hover:bg-violet-50/50'
                    }`}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      const file = e.dataTransfer?.files?.[0];
                      if (file) {
                        if (file.size > 5 * 1024 * 1024) {
                          toast.error('File size exceeds 5MB limit');
                          return;
                        }
                        if (!file.type.startsWith('image/')) {
                          toast.error('Only image files are allowed');
                          return;
                        }
                        setImageFile(file);
                        setImagePreview(URL.createObjectURL(file));
                      }
                    }}
                  >
                    <input
                      type="file"
                      accept="image/jpeg, image/png, image/webp"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          if (file.size > 5 * 1024 * 1024) {
                            toast.error('File size exceeds 5MB limit');
                            e.target.value = ''; // Reset input
                            return;
                          }
                          if (!file.type.startsWith('image/')) {
                            toast.error('Only image files are allowed');
                            e.target.value = ''; // Reset input
                            return;
                          }
                          setImageFile(file);
                          setImagePreview(URL.createObjectURL(file));
                        }
                      }}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <Upload className={`mb-3 transition-colors ${isDragging ? 'text-violet-500' : 'text-gray-300'}`} size={32} />
                    <p className="text-sm text-gray-600 mb-1">
                      Drag & drop or <span className="text-violet-600 font-medium underline underline-offset-2">browse</span>
                    </p>
                    <p className="text-xs text-gray-400">JPEG, PNG or WEBP up to 5MB</p>
                  </div>
                )}
              </div>

              {/* Display order + toggles */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Display Order</label>
                  <input
                    type="number"
                    value={form.display_order}
                    onChange={(e) => setForm((f) => ({ ...f, display_order: Number(e.target.value) }))}
                    className={inputClass}
                  />
                </div>
                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, is_featured: !f.is_featured }))}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                      form.is_featured
                        ? 'bg-amber-50 text-amber-700 border-2 border-amber-200'
                        : 'bg-gray-50 text-gray-500 border-2 border-gray-100'
                    }`}
                  >
                    {form.is_featured ? '⭐' : '☆'} Featured
                  </button>
                </div>
                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, is_active: !f.is_active }))}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                      form.is_active
                        ? 'bg-emerald-50 text-emerald-700 border-2 border-emerald-200'
                        : 'bg-gray-50 text-gray-500 border-2 border-gray-100'
                    }`}
                  >
                    {form.is_active ? '✅' : '⬜'} Active
                  </button>
                </div>
              </div>

              {/* Submit */}
              <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setModal(null)}
                  className="px-5 py-2.5 text-sm font-semibold text-gray-500 hover:text-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isMutating || !form.name.trim()}
                  className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl text-sm font-bold hover:from-violet-700 hover:to-purple-700 disabled:from-gray-300 disabled:to-gray-300 transition-all shadow-lg shadow-violet-200 disabled:shadow-none"
                >
                  {isMutating || uploadingImage ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
                  {modal === 'create' ? 'Create' : 'Update'}
                  {uploadingImage ? ' & Uploading...' : ''}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Collection"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
        loading={deleteMutation.isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
