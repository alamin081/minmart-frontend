/**
 * Categories Management — List, create, edit, delete
 */
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/shared/PageHeader';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { categoryApi } from '@/lib/api';
import { showToast } from '@/lib/utils/toast';
import { getApiErrorMessage } from '@/lib/utils/error';
import type { Category, CreateCategoryRequest } from '@/types/product.types';

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', parent_id: '', sort_order: '0', is_active: true });

  const loadCategories = async () => {
    setLoading(true);
    try {
      const data = await categoryApi.getTree();
      setCategories(Array.isArray(data) ? data : []);
    } catch (e) { showToast.error(getApiErrorMessage(e)); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadCategories(); }, []);

  const openCreate = () => {
    setEditTarget(null);
    setForm({ name: '', description: '', parent_id: '', sort_order: '0', is_active: true });
    setShowForm(true);
  };

  const openEdit = (cat: Category) => {
    setEditTarget(cat);
    setForm({
      name: cat.name, description: cat.description || '', parent_id: cat.parent_id ? String(cat.parent_id) : '',
      sort_order: String(cat.sort_order), is_active: cat.is_active,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const payload: CreateCategoryRequest = {
        name: form.name.trim(), description: form.description.trim() || undefined,
        parent_id: form.parent_id ? parseInt(form.parent_id) : undefined,
        sort_order: parseInt(form.sort_order) || 0, is_active: form.is_active,
      };
      if (editTarget) {
        await categoryApi.update(editTarget.id, payload);
        showToast.success('Category updated');
      } else {
        await categoryApi.create(payload);
        showToast.success('Category created');
      }
      setShowForm(false);
      loadCategories();
    } catch (e) { showToast.error(getApiErrorMessage(e)); }
    finally { setActionLoading(false); }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setActionLoading(true);
    try {
      await categoryApi.delete(deleteTarget.id);
      showToast.success('Category deleted');
      setDeleteTarget(null);
      loadCategories();
    } catch (e) { showToast.error(getApiErrorMessage(e)); }
    finally { setActionLoading(false); }
  };

  const flatCategories = categories.flatMap(c => [c, ...(c.children || [])]);
  const inputCls = "w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition";

  const renderCategory = (cat: Category, level = 0) => (
    <div key={cat.id}>
      <div className={`flex items-center justify-between py-3 px-4 hover:bg-gray-50 transition-colors ${level > 0 ? 'pl-10 bg-gray-50/50' : ''}`}>
        <div className="flex items-center gap-3">
          <span className="text-lg">{level > 0 ? '↳' : '📁'}</span>
          <div>
            <p className="font-medium text-gray-800">{cat.name}</p>
            <p className="text-xs text-gray-500">{cat.slug} · Order: {cat.sort_order}</p>
          </div>
          {!cat.is_active && <span className="text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded">Inactive</span>}
        </div>
        <div className="flex gap-2">
          <button onClick={() => openEdit(cat)}
            className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors">Edit</button>
          <button onClick={() => setDeleteTarget(cat)}
            className="text-xs px-2 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors">Delete</button>
        </div>
      </div>
      {cat.children?.map(child => renderCategory(child, level + 1))}
    </div>
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Categories" description="Manage product categories"
        breadcrumbs={[{ label: 'Dashboard', href: '/dashboard/super-admin' }, { label: 'Categories' }]}
        actions={
          <button onClick={openCreate}
            className="px-4 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors">
            + Add Category
          </button>
        } />

      {/* Category Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50" onClick={() => setShowForm(false)} />
          <div className="relative bg-white rounded-xl shadow-xl max-w-lg w-full p-6">
            <h3 className="text-lg font-semibold mb-4">{editTarget ? 'Edit Category' : 'Create Category'}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                <input value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))} required className={inputCls} /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea value={form.description} onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))} className={`${inputCls} h-20 resize-none`} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Parent Category</label>
                  <select value={form.parent_id} onChange={(e) => setForm(f => ({ ...f, parent_id: e.target.value }))} className={inputCls}>
                    <option value="">None (Root)</option>
                    {flatCategories.filter(c => c.id !== editTarget?.id).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Sort Order</label>
                  <input type="number" value={form.sort_order} onChange={(e) => setForm(f => ({ ...f, sort_order: e.target.value }))} className={inputCls} /></div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.is_active} onChange={(e) => setForm(f => ({ ...f, is_active: e.target.checked }))}
                  className="w-4 h-4 rounded border-gray-300 text-blue-600" /><span className="text-sm text-gray-700">Active</span></label>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={actionLoading}
                  className="px-6 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors">
                  {actionLoading ? 'Saving...' : (editTarget ? 'Update' : 'Create')}</button>
                <button type="button" onClick={() => setShowForm(false)}
                  className="px-6 py-2.5 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-200 transition-colors">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Tree */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 divide-y divide-gray-200">
        {loading ? (
          <div className="p-12 flex justify-center"><div className="animate-spin h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full" /></div>
        ) : categories.length === 0 ? (
          <div className="p-12 text-center text-gray-500">No categories yet</div>
        ) : (
          categories.map(cat => renderCategory(cat))
        )}
      </div>

      <ConfirmDialog open={!!deleteTarget} title="Delete Category"
        message={`Delete "${deleteTarget?.name}"? Categories with products or children cannot be deleted.`}
        confirmText="Delete" variant="danger" loading={actionLoading}
        onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} />
    </div>
  );
}
