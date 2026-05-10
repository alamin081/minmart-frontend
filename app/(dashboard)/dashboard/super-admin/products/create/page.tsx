/**
 * Create/Edit Product Form
 */
'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { PageHeader } from '@/components/shared/PageHeader';
import { productApi, categoryApi } from '@/lib/api';
import { showToast } from '@/lib/utils/toast';
import { getApiErrorMessage } from '@/lib/utils/error';
import type { Category } from '@/types/product.types';

export default function ProductFormPage() {
  const router = useRouter();
  const params = useParams();
  const productId = params?.id ? Number(params.id) : null;
  const isEdit = !!productId;

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '', description: '', price: '', discount_price: '', sku: '',
    category_id: '', weight: '', is_featured: false,
  });

  useEffect(() => {
    categoryApi.getAll().then((c: any) => setCategories(Array.isArray(c) ? c : [])).catch(() => {});
    if (isEdit && productId) {
      productApi.getById(productId).then((p) => {
        setForm({
          name: p.name, description: p.description || '', price: String(p.price),
          discount_price: p.discount_price ? String(p.discount_price) : '',
          sku: p.sku, category_id: p.category_id ? String(p.category_id) : '',
          weight: p.weight ? String(p.weight) : '', is_featured: p.is_featured,
        });
      }).catch((e) => showToast.error(getApiErrorMessage(e)));
    }
  }, [isEdit, productId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        name: form.name.trim(), description: form.description.trim() || undefined,
        price: parseFloat(form.price), discount_price: form.discount_price ? parseFloat(form.discount_price) : undefined,
        sku: form.sku.trim(), category_id: form.category_id ? parseInt(form.category_id) : undefined,
        weight: form.weight ? parseFloat(form.weight) : undefined, is_featured: form.is_featured,
      };
      if (isEdit && productId) {
        await productApi.update(productId, payload);
        showToast.success('Product updated');
      } else {
        await productApi.create(payload);
        showToast.success('Product created');
      }
      router.push('/dashboard/super-admin/products');
    } catch (e) { showToast.error(getApiErrorMessage(e)); }
    finally { setLoading(false); }
  };

  const inputCls = "w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition";

  return (
    <div className="space-y-6">
      <PageHeader title={isEdit ? 'Edit Product' : 'Create Product'}
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard/super-admin' },
          { label: 'Products', href: '/dashboard/super-admin/products' },
          { label: isEdit ? 'Edit' : 'Create' },
        ]} />

      <form onSubmit={handleSubmit} className="max-w-2xl bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Product Name *</label>
          <input value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
            required className={inputCls} placeholder="Product name" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea value={form.description} onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
            className={`${inputCls} h-24 resize-none`} placeholder="Product description" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Price *</label>
            <input type="number" step="0.01" min="0" value={form.price}
              onChange={(e) => setForm(f => ({ ...f, price: e.target.value }))} required className={inputCls} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Discount Price</label>
            <input type="number" step="0.01" min="0" value={form.discount_price}
              onChange={(e) => setForm(f => ({ ...f, discount_price: e.target.value }))} className={inputCls} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">SKU *</label>
            <input value={form.sku} onChange={(e) => setForm(f => ({ ...f, sku: e.target.value }))}
              required className={inputCls} placeholder="Unique SKU" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Weight (kg)</label>
            <input type="number" step="0.01" min="0" value={form.weight}
              onChange={(e) => setForm(f => ({ ...f, weight: e.target.value }))} className={inputCls} />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
          <select value={form.category_id} onChange={(e) => setForm(f => ({ ...f, category_id: e.target.value }))}
            className={inputCls}>
            <option value="">No Category</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={form.is_featured}
            onChange={(e) => setForm(f => ({ ...f, is_featured: e.target.checked }))}
            className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
          <span className="text-sm text-gray-700">Featured Product</span>
        </label>
        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={loading}
            className="px-6 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors">
            {loading ? 'Saving...' : (isEdit ? 'Update Product' : 'Create Product')}
          </button>
          <button type="button" onClick={() => router.back()}
            className="px-6 py-2.5 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-200 transition-colors">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
