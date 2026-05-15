/**
 * ProductForm — Create/Edit product with Simple or Variant mode
 * ============================================================
 * - Simple Product: root-level SKU + Price (no variants)
 * - Variant Product: one or more variants, each with SKU + Price
 *
 * Validation is conditional based on which mode the user selects.
 */
'use client';

import { useState, useEffect } from 'react';
import { Save, Loader2, Plus, Trash2, Package, Layers, AlertCircle } from 'lucide-react';
import type { Product, CreateProductRequest } from '@/types/product.types';
import {
  buildProductPayload,
  validateProductForm,
  type ProductFormValues,
  type VariantFormValues,
  type ValidationError,
} from '@/lib/utils/payload';
import { useCategoryTree } from '../hooks/useCategories';

interface ProductFormProps {
  product?: Product | null;
  onSubmit: (data: CreateProductRequest) => void;
  loading?: boolean;
}

type ProductMode = 'simple' | 'variant';

function flattenCategories(
  cats: { id: number; name: string; children?: any[] }[],
  level = 0,
): { id: number; name: string; level: number }[] {
  const result: { id: number; name: string; level: number }[] = [];
  cats.forEach((c) => {
    result.push({ id: c.id, name: c.name, level });
    if (c.children) result.push(...flattenCategories(c.children, level + 1));
  });
  return result;
}

const EMPTY_VARIANT: VariantFormValues = {
  name: '',
  sku: '',
  price: '',
  cost_price: '',
  barcode: '',
  weight: '',
  is_default: false,
};

export function ProductForm({ product, onSubmit, loading }: ProductFormProps) {
  const isEdit = !!product;
  const { data: categoryTree } = useCategoryTree();
  const flatCats = categoryTree ? flattenCategories(categoryTree) : [];

  // Determine initial mode from existing product data
  const initialMode: ProductMode =
    product?.variants && product.variants.length > 0 ? 'variant' : 'simple';

  const [mode, setMode] = useState<ProductMode>(initialMode);
  const [errors, setErrors] = useState<ValidationError[]>([]);

  const [form, setForm] = useState<ProductFormValues>({
    name: '',
    slug: '',
    description: '',
    category_id: undefined,
    brand_id: undefined,
    is_featured: false,
    status: 'ACTIVE',
    meta_title: '',
    meta_description: '',
    keywords: '',
    // Simple product fields
    sku: '',
    price: '',
    cost_price: '',
    barcode: '',
    // Variants
    variants: [],
  });

  // Populate form on edit
  useEffect(() => {
    if (product) {
      const hasVariants = product.variants && product.variants.length > 0;
      setMode(hasVariants ? 'variant' : 'simple');
      setForm({
        name: product.name || '',
        slug: product.slug || '',
        description: product.description || '',
        category_id: product.category_id || undefined,
        brand_id: product.brand_id || undefined,
        is_featured: product.is_featured || false,
        status: product.status || 'ACTIVE',
        meta_title: product.meta_title || '',
        meta_description: product.meta_description || '',
        keywords: product.keywords || '',
        sku: product.sku || '',
        price: product.price ? String(product.price) : '',
        cost_price: product.cost_price ? String(product.cost_price) : '',
        barcode: '',
        variants: hasVariants
          ? product.variants!.map((v) => ({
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
    }
  }, [product]);

  const update = (key: string, value: unknown) => {
    setForm((p) => ({ ...p, [key]: value }));
    // Clear field-level error when user edits
    setErrors((prev) => prev.filter((e) => e.field !== key));
  };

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
    // Clear all variant errors for removed index
    setErrors((prev) => prev.filter((e) => !e.field.startsWith(`variants.${index}.`)));
  };

  // ── Submit ──
  const handleSubmit = (e: React.FormEvent) => {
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

    // Build payload
    const payload = buildProductPayload(formValues);

    // Debug logging
    console.log('Create Product Payload:', JSON.stringify(payload, null, 2));

    onSubmit(payload);
  };

  // Helper to check if a field has an error
  const fieldError = (field: string): string | undefined =>
    errors.find((e) => e.field === field)?.message;

  const inputBase =
    'w-full px-4 py-3 border rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 transition-all placeholder:text-gray-300';
  const inputOk = `${inputBase} border-gray-200 focus:border-emerald-400 focus:ring-emerald-100`;
  const inputErr = `${inputBase} border-red-300 focus:border-red-400 focus:ring-red-100 bg-red-50/30`;

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* ── Global Validation Banner ──────────── */}
      {errors.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start gap-3">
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

      {/* ── Product Mode Toggle ───────────────── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide">
            Product Type
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">
            Choose whether this product has variants or is a simple product
          </p>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setMode('simple')}
              className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${
                mode === 'simple'
                  ? 'border-emerald-400 bg-emerald-50 shadow-sm shadow-emerald-100'
                  : 'border-gray-100 bg-gray-50/50 hover:border-gray-200'
              }`}
            >
              <div
                className={`p-2.5 rounded-lg ${
                  mode === 'simple' ? 'bg-emerald-100 text-emerald-600' : 'bg-gray-100 text-gray-400'
                }`}
              >
                <Package size={20} />
              </div>
              <div className="text-left">
                <p className={`text-sm font-bold ${mode === 'simple' ? 'text-emerald-800' : 'text-gray-600'}`}>
                  Simple Product
                </p>
                <p className="text-xs text-gray-400 mt-0.5">Single SKU &amp; price</p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('variant');
                // Auto-add one variant if none exist
                if (!form.variants || form.variants.length === 0) {
                  addVariant();
                }
              }}
              className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${
                mode === 'variant'
                  ? 'border-violet-400 bg-violet-50 shadow-sm shadow-violet-100'
                  : 'border-gray-100 bg-gray-50/50 hover:border-gray-200'
              }`}
            >
              <div
                className={`p-2.5 rounded-lg ${
                  mode === 'variant' ? 'bg-violet-100 text-violet-600' : 'bg-gray-100 text-gray-400'
                }`}
              >
                <Layers size={20} />
              </div>
              <div className="text-left">
                <p className={`text-sm font-bold ${mode === 'variant' ? 'text-violet-800' : 'text-gray-600'}`}>
                  Variant Product
                </p>
                <p className="text-xs text-gray-400 mt-0.5">Multiple sizes / options</p>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* ── Basic Info ────────────────────────── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide">
            Basic Information
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">Product identity details</p>
        </div>
        <div className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Product Name <span className="text-red-500">*</span>
            </label>
            <input
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              placeholder="e.g., Fresh Milk"
              required
              className={fieldError('name') ? inputErr : inputOk}
            />
            {fieldError('name') && (
              <p className="text-xs text-red-500 mt-1">{fieldError('name')}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Description
            </label>
            <textarea
              value={form.description || ''}
              onChange={(e) => update('description', e.target.value)}
              rows={3}
              placeholder="Brief product description..."
              className={`${inputOk} resize-none`}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Category
              </label>
              <select
                value={form.category_id || ''}
                onChange={(e) =>
                  update('category_id', e.target.value ? Number(e.target.value) : undefined)
                }
                className={inputOk}
              >
                <option value="">Select Category</option>
                {flatCats.map((c) => (
                  <option key={c.id} value={c.id}>
                    {'—'.repeat(c.level)} {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Status
              </label>
              <select
                value={form.status || 'ACTIVE'}
                onChange={(e) => update('status', e.target.value)}
                className={inputOk}
              >
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
                <option value="DRAFT">Draft</option>
              </select>
            </div>
          </div>
          <div className="flex items-end">
            <button
              type="button"
              onClick={() => update('is_featured', !form.is_featured)}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-all ${
                form.is_featured
                  ? 'bg-amber-50 text-amber-700 border-2 border-amber-200 shadow-sm'
                  : 'bg-gray-50 text-gray-500 border-2 border-gray-100'
              }`}
            >
              <span className="text-lg">{form.is_featured ? '⭐' : '☆'}</span>
              {form.is_featured ? 'Featured' : 'Not Featured'}
            </button>
          </div>
        </div>
      </div>

      {/* ── Simple Product: SKU & Pricing ──────── */}
      {mode === 'simple' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-emerald-50 to-white">
            <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide">
              Pricing &amp; SKU
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Required for simple products (no variants)
            </p>
          </div>
          <div className="p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  SKU <span className="text-red-500">*</span>
                </label>
                <input
                  value={form.sku || ''}
                  onChange={(e) => update('sku', e.target.value)}
                  placeholder="e.g., FM001"
                  className={fieldError('sku') ? inputErr : inputOk}
                />
                {fieldError('sku') && (
                  <p className="text-xs text-red-500 mt-1">{fieldError('sku')}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Barcode
                </label>
                <input
                  value={form.barcode || ''}
                  onChange={(e) => update('barcode', e.target.value)}
                  placeholder="Optional barcode"
                  className={inputOk}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Price (৳) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.price || ''}
                  onChange={(e) => update('price', e.target.value)}
                  placeholder="0.00"
                  className={fieldError('price') ? inputErr : inputOk}
                />
                {fieldError('price') && (
                  <p className="text-xs text-red-500 mt-1">{fieldError('price')}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Cost Price (৳)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.cost_price || ''}
                  onChange={(e) => update('cost_price', e.target.value)}
                  placeholder="Optional"
                  className={inputOk}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Variant Product: Variant List ──────── */}
      {mode === 'variant' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-violet-50 to-white flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide">
                Variants
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">
                Each variant is a sellable unit with its own SKU and price
              </p>
            </div>
            <button
              type="button"
              onClick={addVariant}
              className="flex items-center gap-1.5 px-4 py-2 bg-violet-600 text-white rounded-lg text-xs font-bold hover:bg-violet-700 transition-colors shadow-sm"
            >
              <Plus size={14} />
              Add Variant
            </button>
          </div>
          <div className="p-6 space-y-4">
            {(!form.variants || form.variants.length === 0) && (
              <div className="text-center py-8 text-gray-400">
                <Layers size={32} className="mx-auto mb-2 opacity-50" />
                <p className="text-sm">No variants added yet</p>
                <p className="text-xs mt-1">Click &quot;Add Variant&quot; to create one</p>
              </div>
            )}
            {form.variants?.map((variant, idx) => (
              <div
                key={idx}
                className="border border-gray-100 rounded-xl p-5 bg-gray-50/30 space-y-4 relative group"
              >
                {/* Variant header */}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-violet-600 uppercase tracking-wide">
                    Variant #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeVariant(idx)}
                    className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                    title="Remove variant"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                {/* Variant fields */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                      Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      value={variant.name}
                      onChange={(e) => updateVariant(idx, 'name', e.target.value)}
                      placeholder="e.g., 500 ml"
                      className={
                        fieldError(`variants.${idx}.name`)
                          ? `${inputErr} !py-2.5 text-xs`
                          : `${inputOk} !py-2.5 text-xs`
                      }
                    />
                    {fieldError(`variants.${idx}.name`) && (
                      <p className="text-xs text-red-500 mt-1">
                        {fieldError(`variants.${idx}.name`)}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                      SKU <span className="text-red-500">*</span>
                    </label>
                    <input
                      value={variant.sku}
                      onChange={(e) => updateVariant(idx, 'sku', e.target.value)}
                      placeholder="e.g., FM500"
                      className={
                        fieldError(`variants.${idx}.sku`)
                          ? `${inputErr} !py-2.5 text-xs`
                          : `${inputOk} !py-2.5 text-xs`
                      }
                    />
                    {fieldError(`variants.${idx}.sku`) && (
                      <p className="text-xs text-red-500 mt-1">
                        {fieldError(`variants.${idx}.sku`)}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                      Price (৳) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={variant.price}
                      onChange={(e) => updateVariant(idx, 'price', e.target.value)}
                      placeholder="0.00"
                      className={
                        fieldError(`variants.${idx}.price`)
                          ? `${inputErr} !py-2.5 text-xs`
                          : `${inputOk} !py-2.5 text-xs`
                      }
                    />
                    {fieldError(`variants.${idx}.price`) && (
                      <p className="text-xs text-red-500 mt-1">
                        {fieldError(`variants.${idx}.price`)}
                      </p>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                      Cost Price (৳)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={variant.cost_price || ''}
                      onChange={(e) => updateVariant(idx, 'cost_price', e.target.value)}
                      placeholder="Optional"
                      className={`${inputOk} !py-2.5 text-xs`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                      Barcode
                    </label>
                    <input
                      value={variant.barcode || ''}
                      onChange={(e) => updateVariant(idx, 'barcode', e.target.value)}
                      placeholder="Optional"
                      className={`${inputOk} !py-2.5 text-xs`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                      Weight (kg)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={variant.weight || ''}
                      onChange={(e) => updateVariant(idx, 'weight', e.target.value)}
                      placeholder="Optional"
                      className={`${inputOk} !py-2.5 text-xs`}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── SEO Fields ────────────────────────── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide">
            SEO &amp; Metadata
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">Search engine optimization fields</p>
        </div>
        <div className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Meta Title
            </label>
            <input
              value={form.meta_title || ''}
              onChange={(e) => update('meta_title', e.target.value)}
              placeholder="Page title for search engines"
              className={inputOk}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Meta Description
            </label>
            <textarea
              value={form.meta_description || ''}
              onChange={(e) => update('meta_description', e.target.value)}
              rows={2}
              placeholder="Search engine description"
              className={`${inputOk} resize-none`}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Keywords
            </label>
            <input
              value={form.keywords || ''}
              onChange={(e) => update('keywords', e.target.value)}
              placeholder="Comma-separated keywords"
              className={inputOk}
            />
          </div>
        </div>
      </div>

      {/* ── Submit ─────────────────────────────── */}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={loading || !form.name.trim()}
          className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-emerald-600 to-emerald-500 text-white rounded-xl text-sm font-bold hover:from-emerald-700 hover:to-emerald-600 disabled:from-gray-300 disabled:to-gray-300 transition-all shadow-lg shadow-emerald-200 disabled:shadow-none"
        >
          {loading ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
          {loading ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
        </button>
      </div>
    </form>
  );
}
