'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { productApi } from '@/lib/api/product.api';
import { categoryApi } from '@/lib/api/category.api';
import type { Category, CreateProductRequest } from '@/types/product.types';
import { ArrowLeft, Save, Package } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CreateProductPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState<CreateProductRequest>({
    name: '', description: '', price: 0, discount_price: undefined, sku: '',
    category_id: undefined, weight: undefined, is_featured: false,
    cost_price: undefined, meta_title: '', meta_description: '',
  });

  useEffect(() => { categoryApi.getAll().then((d: Category[]) => setCategories(d || [])).catch(() => {}); }, []);

  const updateField = (key: string, value: unknown) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = 'Product name is required';
    if (!form.sku.trim()) errs.sku = 'SKU is required';
    if (!form.price || form.price <= 0) errs.price = 'Price must be greater than 0';
    if (form.discount_price && form.discount_price >= form.price) errs.discount_price = 'Must be less than price';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const payload = { ...form };
      if (!payload.discount_price) delete payload.discount_price;
      if (!payload.category_id) delete payload.category_id;
      if (!payload.weight) delete payload.weight;
      if (!payload.cost_price) delete payload.cost_price;
      if (!payload.meta_title) delete payload.meta_title;
      if (!payload.meta_description) delete payload.meta_description;

      await productApi.create(payload);
      toast.success('Product created successfully!');
      router.push('/dashboard/admin/products');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to create product');
    } finally { setSubmitting(false); }
  };

  const flattenCategories = (cats: Category[], level = 0): { id: number; name: string; level: number }[] => {
    const result: { id: number; name: string; level: number }[] = [];
    cats.forEach((cat) => {
      result.push({ id: cat.id, name: cat.name, level });
      if (cat.children) result.push(...flattenCategories(cat.children, level + 1));
    });
    return result;
  };

  const Input = ({ label, name, type = 'text', required = false, placeholder = '', ...props }: any) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">{label} {required && <span className="text-red-500">*</span>}</label>
      <input type={type} value={(form as any)[name] ?? ''} placeholder={placeholder}
        onChange={(e) => updateField(name, type === 'number' ? (e.target.value ? Number(e.target.value) : undefined) : e.target.value)}
        className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 transition-colors ${errors[name] ? 'border-red-300 focus:ring-red-100' : 'border-gray-200 focus:border-emerald-300 focus:ring-emerald-100'}`}
        {...props} />
      {errors[name] && <p className="text-xs text-red-500 mt-1">{errors[name]}</p>}
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button onClick={() => router.back()} className="p-2 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors">
          <ArrowLeft size={20} className="text-gray-500" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Package className="text-emerald-600" size={24} /> Create New Product
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">Fill in the details below</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-5">
          <h2 className="text-base font-semibold text-gray-800 border-b border-gray-100 pb-3">Basic Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <Input label="Product Name" name="name" required placeholder="e.g. Premium Basmati Rice 5kg" />
            </div>
            <Input label="SKU" name="sku" required placeholder="e.g. RICE-BASM-5KG" />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Category</label>
              <select value={form.category_id || ''} onChange={(e) => updateField('category_id', e.target.value ? Number(e.target.value) : undefined)}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-emerald-300 focus:ring-2 focus:ring-emerald-100">
                <option value="">Select Category</option>
                {flattenCategories(categories).map((cat) => (
                  <option key={cat.id} value={cat.id}>{'—'.repeat(cat.level)} {cat.name}</option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
              <textarea value={form.description || ''} onChange={(e) => updateField('description', e.target.value)} rows={4} placeholder="Product description..."
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-emerald-300 focus:ring-2 focus:ring-emerald-100 resize-none" />
            </div>
          </div>
        </div>

        {/* Pricing */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-5">
          <h2 className="text-base font-semibold text-gray-800 border-b border-gray-100 pb-3">Pricing</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <Input label="Price (৳)" name="price" type="number" required placeholder="0.00" step="0.01" min="0" />
            <Input label="Discount Price (৳)" name="discount_price" type="number" placeholder="0.00" step="0.01" min="0" />
            <Input label="Cost Price (৳)" name="cost_price" type="number" placeholder="0.00" step="0.01" min="0" />
          </div>
        </div>

        {/* Physical */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-5">
          <h2 className="text-base font-semibold text-gray-800 border-b border-gray-100 pb-3">Physical Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Input label="Weight (kg)" name="weight" type="number" placeholder="0.00" step="0.01" min="0" />
            <div className="flex items-center gap-3 pt-6">
              <input type="checkbox" id="is_featured" checked={form.is_featured || false}
                onChange={(e) => updateField('is_featured', e.target.checked)}
                className="w-5 h-5 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500" />
              <label htmlFor="is_featured" className="text-sm font-medium text-gray-700 cursor-pointer">Mark as Featured Product</label>
            </div>
          </div>
        </div>

        {/* SEO */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-5">
          <h2 className="text-base font-semibold text-gray-800 border-b border-gray-100 pb-3">SEO (Optional)</h2>
          <div className="grid grid-cols-1 gap-5">
            <Input label="Meta Title" name="meta_title" placeholder="SEO title (auto-generated from product name if empty)" />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Meta Description</label>
              <textarea value={form.meta_description || ''} onChange={(e) => updateField('meta_description', e.target.value)} rows={2} placeholder="SEO description..."
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-emerald-300 focus:ring-2 focus:ring-emerald-100 resize-none" />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button type="button" onClick={() => router.back()}
            className="px-6 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button type="submit" disabled={submitting}
            className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 disabled:bg-gray-300 transition-colors shadow-lg shadow-emerald-200">
            <Save size={16} /> {submitting ? 'Creating...' : 'Create Product'}
          </button>
        </div>
      </form>
    </div>
  );
}
