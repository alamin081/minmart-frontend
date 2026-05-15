/**
 * Create/Edit Product Form (Super-Admin)
 * ============================================================
 * Supports both Simple and Variant product creation.
 * Uses the shared payload builder for correct API format.
 */
'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Plus, Trash2, Package, Layers, AlertCircle } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { productApi, categoryApi } from '@/lib/api';
import { showToast } from '@/lib/utils/toast';
import { getApiErrorMessage } from '@/lib/utils/error';
import {
  buildProductPayload,
  validateProductForm,
  type ProductFormValues,
  type VariantFormValues,
  type ValidationError,
} from '@/lib/utils/payload';
import type { Category } from '@/types/product.types';

type ProductMode = 'simple' | 'variant';

const EMPTY_VARIANT: VariantFormValues = {
  name: '',
  sku: '',
  price: '',
  cost_price: '',
  barcode: '',
  weight: '',
  is_default: false,
};

export default function ProductFormPage() {
  const router = useRouter();
  const params = useParams();
  const productId = params?.id ? Number(params.id) : null;
  const isEdit = !!productId;

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<ProductMode>('simple');
  const [errors, setErrors] = useState<ValidationError[]>([]);

  const [form, setForm] = useState<ProductFormValues>({
    name: '',
    description: '',
    sku: '',
    price: '',
    cost_price: '',
    barcode: '',
    category_id: undefined,
    is_featured: false,
    status: 'ACTIVE',
    variants: [],
  });

  useEffect(() => {
    categoryApi
      .getAll()
      .then((c: any) => setCategories(Array.isArray(c) ? c : c?.data || []))
      .catch(() => {});

    if (isEdit && productId) {
      productApi
        .getById(productId)
        .then((p) => {
          const hasVariants = p.variants && p.variants.length > 0;
          setMode(hasVariants ? 'variant' : 'simple');
          setForm({
            name: p.name,
            description: p.description || '',
            sku: p.sku || '',
            price: p.price ? String(p.price) : '',
            cost_price: p.cost_price ? String(p.cost_price) : '',
            barcode: '',
            category_id: p.category_id || undefined,
            is_featured: p.is_featured,
            status: p.status || 'ACTIVE',
            variants: hasVariants
              ? p.variants!.map((v) => ({
                  name: v.name,
                  sku: v.sku,
                  price: String(v.price),
                  cost_price: v.cost_price ? String(v.cost_price) : '',
                  barcode: v.barcode || '',
                  weight: v.weight ? String(v.weight) : '',
                  is_default: v.is_default || false,
                }))
              : [],
          });
        })
        .catch((e) => showToast.error(getApiErrorMessage(e)));
    }
  }, [isEdit, productId]);

  // ── Variant management ──
  const addVariant = () => {
    setForm((p) => ({
      ...p,
      variants: [...(p.variants || []), { ...EMPTY_VARIANT }],
    }));
  };

  const updateVariant = (index: number, key: string, value: unknown) => {
    setForm((p) => {
      const variants = [...(p.variants || [])];
      variants[index] = { ...variants[index], [key]: value };
      return { ...p, variants };
    });
    setErrors((prev) => prev.filter((e) => e.field !== `variants.${index}.${key}`));
  };

  const removeVariant = (index: number) => {
    setForm((p) => ({
      ...p,
      variants: (p.variants || []).filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Build form values based on mode
    const formValues: ProductFormValues = {
      ...form,
      variants: mode === 'variant' ? form.variants : [],
    };

    // Validate
    const validationErrors = validateProductForm(formValues);
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors([]);
    setLoading(true);

    try {
      const payload = buildProductPayload(formValues);

      // Debug logging
      console.log('Create Product Payload:', JSON.stringify(payload, null, 2));

      if (isEdit && productId) {
        await productApi.update(productId, payload);
        showToast.success('Product updated');
      } else {
        await productApi.create(payload);
        showToast.success('Product created');
      }
      router.push('/dashboard/super-admin/products');
    } catch (e: any) {
      const status = e?.status || e?.response?.status;
      if (status === 401) {
        showToast.error('Your session expired. Please log in again.');
      } else {
        showToast.error(getApiErrorMessage(e));
      }
    } finally {
      setLoading(false);
    }
  };

  const fieldError = (field: string): string | undefined =>
    errors.find((e) => e.field === field)?.message;

  const inputCls =
    'w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition';
  const inputErrCls =
    'w-full px-4 py-2.5 border border-red-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-400 bg-red-50/30 transition';

  return (
    <div className="space-y-6">
      <PageHeader
        title={isEdit ? 'Edit Product' : 'Create Product'}
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard/super-admin' },
          { label: 'Products', href: '/dashboard/super-admin/products' },
          { label: isEdit ? 'Edit' : 'Create' },
        ]}
      />

      {/* Validation Errors Banner */}
      {errors.length > 0 && (
        <div className="max-w-2xl bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
          <AlertCircle className="text-red-500 mt-0.5 shrink-0" size={18} />
          <div>
            <p className="text-sm font-semibold text-red-800">
              Please fix the following errors:
            </p>
            <ul className="mt-1 space-y-0.5">
              {errors.map((err, i) => (
                <li key={i} className="text-xs text-red-600">
                  • {err.message}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="max-w-2xl bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-5"
      >
        {/* ── Product Type Toggle ── */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Product Type</label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setMode('simple')}
              className={`flex items-center gap-2 p-3 rounded-lg border-2 text-sm font-semibold transition-all ${
                mode === 'simple'
                  ? 'border-blue-400 bg-blue-50 text-blue-700'
                  : 'border-gray-200 text-gray-500 hover:border-gray-300'
              }`}
            >
              <Package size={16} />
              Simple Product
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('variant');
                if (!form.variants || form.variants.length === 0) addVariant();
              }}
              className={`flex items-center gap-2 p-3 rounded-lg border-2 text-sm font-semibold transition-all ${
                mode === 'variant'
                  ? 'border-violet-400 bg-violet-50 text-violet-700'
                  : 'border-gray-200 text-gray-500 hover:border-gray-300'
              }`}
            >
              <Layers size={16} />
              With Variants
            </button>
          </div>
        </div>

        {/* ── Basic Fields ── */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Product Name *</label>
          <input
            value={form.name}
            onChange={(e) => {
              setForm((f) => ({ ...f, name: e.target.value }));
              setErrors((prev) => prev.filter((er) => er.field !== 'name'));
            }}
            required
            className={fieldError('name') ? inputErrCls : inputCls}
            placeholder="Product name"
          />
          {fieldError('name') && <p className="text-xs text-red-500 mt-1">{fieldError('name')}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            value={form.description || ''}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            className={`${inputCls} h-24 resize-none`}
            placeholder="Product description"
          />
        </div>

        {/* ── Simple Product: SKU & Price ── */}
        {mode === 'simple' && (
          <div className="space-y-4 p-4 bg-blue-50/30 rounded-lg border border-blue-100">
            <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide">
              Pricing &amp; SKU (required)
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Price *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.price || ''}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, price: e.target.value }));
                    setErrors((prev) => prev.filter((er) => er.field !== 'price'));
                  }}
                  className={fieldError('price') ? inputErrCls : inputCls}
                />
                {fieldError('price') && (
                  <p className="text-xs text-red-500 mt-1">{fieldError('price')}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Cost Price
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.cost_price || ''}
                  onChange={(e) => setForm((f) => ({ ...f, cost_price: e.target.value }))}
                  className={inputCls}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">SKU *</label>
                <input
                  value={form.sku || ''}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, sku: e.target.value }));
                    setErrors((prev) => prev.filter((er) => er.field !== 'sku'));
                  }}
                  className={fieldError('sku') ? inputErrCls : inputCls}
                  placeholder="Unique SKU"
                />
                {fieldError('sku') && (
                  <p className="text-xs text-red-500 mt-1">{fieldError('sku')}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Barcode</label>
                <input
                  value={form.barcode || ''}
                  onChange={(e) => setForm((f) => ({ ...f, barcode: e.target.value }))}
                  className={inputCls}
                  placeholder="Optional"
                />
              </div>
            </div>
          </div>
        )}

        {/* ── Variant Product: Variants ── */}
        {mode === 'variant' && (
          <div className="space-y-4 p-4 bg-violet-50/30 rounded-lg border border-violet-100">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-violet-700 uppercase tracking-wide">
                Variants
              </p>
              <button
                type="button"
                onClick={addVariant}
                className="flex items-center gap-1 px-3 py-1.5 bg-violet-600 text-white rounded-lg text-xs font-bold hover:bg-violet-700 transition-colors"
              >
                <Plus size={12} />
                Add
              </button>
            </div>
            {form.variants?.map((variant, idx) => (
              <div
                key={idx}
                className="p-4 bg-white border border-gray-200 rounded-lg space-y-3 relative group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-violet-600">Variant #{idx + 1}</span>
                  {(form.variants?.length || 0) > 1 && (
                    <button
                      type="button"
                      onClick={() => removeVariant(idx)}
                      className="p-1 text-gray-300 hover:text-red-500 rounded transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Name *</label>
                    <input
                      value={variant.name}
                      onChange={(e) => updateVariant(idx, 'name', e.target.value)}
                      className={fieldError(`variants.${idx}.name`) ? inputErrCls : inputCls}
                      placeholder="e.g., 500 ml"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">SKU *</label>
                    <input
                      value={variant.sku}
                      onChange={(e) => updateVariant(idx, 'sku', e.target.value)}
                      className={fieldError(`variants.${idx}.sku`) ? inputErrCls : inputCls}
                      placeholder="e.g., FM500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Price *</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={variant.price}
                      onChange={(e) => updateVariant(idx, 'price', e.target.value)}
                      className={fieldError(`variants.${idx}.price`) ? inputErrCls : inputCls}
                      placeholder="0.00"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Cost Price
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={variant.cost_price || ''}
                      onChange={(e) => updateVariant(idx, 'cost_price', e.target.value)}
                      className={inputCls}
                      placeholder="Optional"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Barcode</label>
                    <input
                      value={variant.barcode || ''}
                      onChange={(e) => updateVariant(idx, 'barcode', e.target.value)}
                      className={inputCls}
                      placeholder="Optional"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Weight (kg)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={variant.weight || ''}
                      onChange={(e) => updateVariant(idx, 'weight', e.target.value)}
                      className={inputCls}
                      placeholder="Optional"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── Category & Status ── */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              value={form.category_id || ''}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  category_id: e.target.value ? parseInt(e.target.value) : undefined,
                }))
              }
              className={inputCls}
            >
              <option value="">No Category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              value={form.status || 'ACTIVE'}
              onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
              className={inputCls}
            >
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="DRAFT">Draft</option>
            </select>
          </div>
        </div>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={form.is_featured || false}
            onChange={(e) => setForm((f) => ({ ...f, is_featured: e.target.checked }))}
            className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <span className="text-sm text-gray-700">Featured Product</span>
        </label>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="px-6 py-2.5 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-200 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
