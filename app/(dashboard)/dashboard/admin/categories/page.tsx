/**
 * Admin Categories Page — Tree view with CRUD
 * Uses React Query hooks for consistency
 */
'use client';

import { useState } from 'react';
import { useCategoryTree, useCreateCategory, useUpdateCategory, useDeleteCategory } from '@/modules/catalog/hooks';
import type { Category, CreateCategoryRequest } from '@/types/product.types';
import { Plus, Edit, Trash2, FolderTree, X, Save, ChevronRight, ChevronDown, Folder, FolderOpen, ToggleLeft, ToggleRight, Loader2 } from 'lucide-react';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import toast from 'react-hot-toast';

// ─── Category Row (recursive tree) ──────────────────
function CategoryRow({ cat, level, onEdit, onDelete }: {
  cat: Category; level: number; onEdit: (c: Category) => void; onDelete: (c: Category) => void;
}) {
  const [expanded, setExpanded] = useState(true);
  const hasChildren = cat.children && cat.children.length > 0;

  return (
    <>
      <tr className="border-b border-gray-50 hover:bg-emerald-50/30 transition-colors">
        <td className="px-5 py-3.5">
          <div className="flex items-center gap-2" style={{ paddingLeft: level * 24 }}>
            <button onClick={() => setExpanded(!expanded)}
              className={`w-6 h-6 rounded flex items-center justify-center ${hasChildren ? 'text-gray-400 hover:bg-gray-100' : 'text-transparent'}`}>
              {hasChildren && (expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />)}
            </button>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${level === 0 ? 'bg-emerald-100 text-emerald-600' : 'bg-gray-100 text-gray-500'}`}>
              {expanded && hasChildren ? <FolderOpen size={15} /> : <Folder size={15} />}
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-800">{cat.name}</p>
              <p className="text-[11px] text-gray-400">/{cat.slug}</p>
            </div>
          </div>
        </td>
        <td className="px-5 py-3.5">
          <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${cat.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
            {cat.is_active ? 'Active' : 'Inactive'}
          </span>
        </td>
        <td className="px-5 py-3.5 text-sm text-gray-500">{cat.sort_order}</td>
        <td className="px-5 py-3.5 text-sm text-gray-400">{cat.children?.length || 0} sub</td>
        <td className="px-5 py-3.5">
          <div className="flex items-center justify-end gap-1">
            <button onClick={() => onEdit(cat)} className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-emerald-600 transition-colors"><Edit size={15} /></button>
            <button onClick={() => onDelete(cat)} className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-red-600 transition-colors"><Trash2 size={15} /></button>
          </div>
        </td>
      </tr>
      {expanded && hasChildren && cat.children!.map((child) => (
        <CategoryRow key={child.id} cat={child} level={level + 1} onEdit={onEdit} onDelete={onDelete} />
      ))}
    </>
  );
}

// ─── Create/Edit Modal ──────────────────────────────
function CategoryModal({ category, categories, onClose, onSaved }: {
  category: Category | null; categories: Category[]; onClose: () => void; onSaved: () => void;
}) {
  const isEdit = !!category;
  const createMut = useCreateCategory();
  const updateMut = useUpdateCategory();

  const [form, setForm] = useState<CreateCategoryRequest>({
    name: category?.name || '', slug: category?.slug || '', description: category?.description || '',
    image_url: category?.image_url || '', parent_id: category?.parent_id || undefined,
    sort_order: category?.sort_order || 0, is_active: category?.is_active ?? true,
  });

  const update = (key: string, value: unknown) => setForm((p) => ({ ...p, [key]: value }));
  const autoSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  const handleNameChange = (name: string) => {
    update('name', name);
    if (!isEdit || !form.slug) update('slug', autoSlug(name));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Name is required'); return; }
    const payload = { ...form };
    if (!payload.slug) payload.slug = autoSlug(payload.name);
    if (!payload.parent_id) delete payload.parent_id;
    if (!payload.description) delete payload.description;
    if (!payload.image_url) delete payload.image_url;

    if (isEdit) {
      updateMut.mutate({ id: category!.id, data: payload }, { onSuccess: onSaved });
    } else {
      createMut.mutate(payload, { onSuccess: onSaved });
    }
  };

  const flatCats = (cats: Category[], level = 0): { id: number; name: string; level: number }[] => {
    const r: { id: number; name: string; level: number }[] = [];
    cats.forEach((c) => {
      if (!isEdit || c.id !== category?.id) {
        r.push({ id: c.id, name: c.name, level });
        if (c.children) r.push(...flatCats(c.children, level + 1));
      }
    });
    return r;
  };

  const saving = createMut.isPending || updateMut.isPending;
  const inputCls = "w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:border-emerald-300 focus:ring-2 focus:ring-emerald-100 transition-all placeholder:text-gray-300";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-lg mx-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-emerald-50 to-white rounded-t-2xl">
          <h2 className="text-lg font-bold text-gray-800">{isEdit ? 'Edit Category' : 'Create Category'}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Name <span className="text-red-500">*</span></label>
            <input value={form.name} onChange={(e) => handleNameChange(e.target.value)} placeholder="Category name" className={inputCls} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Slug</label>
            <input value={form.slug || ''} onChange={(e) => update('slug', e.target.value)} placeholder="auto-generated" className={inputCls + ' font-mono'} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Parent Category</label>
            <select value={form.parent_id || ''} onChange={(e) => update('parent_id', e.target.value ? Number(e.target.value) : undefined)} className={inputCls}>
              <option value="">None (Root Category)</option>
              {flatCats(categories).map((c) => <option key={c.id} value={c.id}>{'—'.repeat(c.level)} {c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Description</label>
            <textarea value={form.description || ''} onChange={(e) => update('description', e.target.value)} rows={2} placeholder="Optional description" className={inputCls + ' resize-none'} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Sort Order</label>
              <input type="number" value={form.sort_order || 0} onChange={(e) => update('sort_order', Number(e.target.value))} className={inputCls} />
            </div>
            <div className="flex items-end pb-1">
              <button type="button" onClick={() => update('is_active', !form.is_active)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${form.is_active ? 'bg-emerald-50 text-emerald-700 border-2 border-emerald-200' : 'bg-gray-50 text-gray-500 border-2 border-gray-100'}`}>
                {form.is_active ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                {form.is_active ? 'Active' : 'Inactive'}
              </button>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
            <button type="button" onClick={onClose} className="px-5 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50">Cancel</button>
            <button type="submit" disabled={saving}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-emerald-500 text-white rounded-xl text-sm font-bold hover:from-emerald-700 hover:to-emerald-600 disabled:from-gray-300 disabled:to-gray-300 shadow-lg shadow-emerald-200 disabled:shadow-none transition-all">
              {saving ? <Loader2 className="animate-spin" size={15} /> : <Save size={15} />}
              {saving ? 'Saving...' : isEdit ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Main Page ──────────────────────────────────────
export default function AdminCategoriesPage() {
  const { data: categories, isLoading } = useCategoryTree();
  const deleteMut = useDeleteCategory();
  const [modal, setModal] = useState<{ open: boolean; category: Category | null }>({ open: false, category: null });
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);

  const cats = categories || [];
  const countAll = (c: Category[]): number => c.reduce((s, x) => s + 1 + countAll(x.children || []), 0);

  const handleDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.children && deleteTarget.children.length > 0) {
      toast.error('Cannot delete: category has subcategories');
      setDeleteTarget(null);
      return;
    }
    deleteMut.mutate(deleteTarget.id, { onSuccess: () => setDeleteTarget(null) });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-200">
              <FolderTree className="text-white" size={22} />
            </div>
            Category Management
          </h1>
          <p className="text-sm text-gray-400 mt-1 ml-[52px]">{countAll(cats)} categories · Nested tree structure</p>
        </div>
        <button onClick={() => setModal({ open: true, category: null })}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-emerald-500 text-white rounded-xl text-sm font-bold hover:from-emerald-700 hover:to-emerald-600 transition-all shadow-lg shadow-emerald-200">
          <Plus size={18} /> Add Category
        </button>
      </div>

      {/* Tree Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">Category</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">Status</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">Order</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">Children</th>
              <th className="text-right text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={i} className="border-b border-gray-50 animate-pulse">
                  <td className="px-5 py-4"><div className="flex items-center gap-3"><div className="w-8 h-8 bg-gray-100 rounded-lg" /><div className="h-4 bg-gray-100 rounded w-28" /></div></td>
                  <td className="px-5 py-4"><div className="h-5 bg-gray-100 rounded-full w-14" /></td>
                  <td className="px-5 py-4"><div className="h-3 bg-gray-100 rounded w-6" /></td>
                  <td className="px-5 py-4"><div className="h-3 bg-gray-100 rounded w-10" /></td>
                  <td className="px-5 py-4"><div className="h-3 bg-gray-100 rounded w-16 ml-auto" /></td>
                </tr>
              ))
            ) : cats.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-16">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gray-50 flex items-center justify-center"><FolderTree className="text-gray-300" size={28} /></div>
                <p className="text-sm font-semibold text-gray-500">No categories yet</p>
                <p className="text-xs text-gray-400 mt-1">Create your first category to organize products</p>
              </td></tr>
            ) : (
              cats.map((cat) => (
                <CategoryRow key={cat.id} cat={cat} level={0}
                  onEdit={(c) => setModal({ open: true, category: c })}
                  onDelete={(c) => setDeleteTarget(c)} />
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create/Edit Modal */}
      {modal.open && (
        <CategoryModal category={modal.category} categories={cats}
          onClose={() => setModal({ open: false, category: null })}
          onSaved={() => setModal({ open: false, category: null })} />
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Category"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This cannot be undone.`}
        confirmText="Delete"
        variant="danger"
        loading={deleteMut.isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
