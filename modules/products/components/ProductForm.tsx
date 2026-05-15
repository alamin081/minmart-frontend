/**
 * ============================================================
 * Product Form — Legacy Create/Edit product form
 * ============================================================
 * Updated to support both Simple and Variant product modes.
 * Uses the shared payload builder.
 */

'use client';

import { useState } from 'react';
import { Plus, Trash2, Package, Layers, AlertCircle } from 'lucide-react';
import { productApi } from '@/lib/api';
import type { CreateProductRequest } from '@/types/product.types';
import {
  buildProductPayload,
  validateProductForm,
  type ProductFormValues,
  type VariantFormValues,
  type ValidationError,
} from '@/lib/utils/payload';
import { getApiErrorMessage } from '@/lib/utils/error';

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

const INITIAL_FORM: ProductFormValues = {
  name: '',
  description: '',
  category_id: 1,
  status: 'ACTIVE',
  sku: '',
  price: '',
  cost_price: '',
  barcode: '',
  variants: [],
};

export function ProductForm() {
  const [form, setForm] = useState<ProductFormValues>(INITIAL_FORM);
  const [mode, setMode] = useState<ProductMode>('simple');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value, type } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'number' ? value : value,
    }));
    setValidationErrors((prev) => prev.filter((err) => err.field !== name));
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
    setValidationErrors((prev) =>
      prev.filter((e) => e.field !== `variants.${index}.${key}`),
    );
  };

  const removeVariant = (index: number) => {
    setForm((p) => ({
      ...p,
      variants: (p.variants || []).filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Build form values based on mode
    const formValues: ProductFormValues = {
      ...form,
      variants: mode === 'variant' ? form.variants : [],
    };

    // Validate
    const errors = validateProductForm(formValues);
    if (errors.length > 0) {
      setValidationErrors(errors);
      return;
    }

    setValidationErrors([]);
    setLoading(true);

    try {
      const payload = buildProductPayload(formValues);

      // Debug logging
      console.log('Create Product Payload:', JSON.stringify(payload, null, 2));

      await productApi.create(payload as CreateProductRequest);
      alert('✅ Product created successfully');
      setForm(INITIAL_FORM);
      setMode('simple');
    } catch (err: any) {
      const status = err?.status || err?.response?.status;
      if (status === 401) {
        setError('Your session expired. Please log in again.');
      } else {
        setError(getApiErrorMessage(err));
      }
    } finally {
      setLoading(false);
    }
  };

  const fieldError = (field: string): string | undefined =>
    validationErrors.find((e) => e.field === field)?.message;

  const inputCls =
    'w-full mt-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400';
  const inputErrCls =
    'w-full mt-1 border border-red-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-400 bg-red-50/30';

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded-lg shadow-md">
      {/* Error banner */}
      {error && (
        <div className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm">{error}</div>
      )}

      {/* Validation errors banner */}
      {validationErrors.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2">
          <AlertCircle className="text-red-500 mt-0.5 shrink-0" size={16} />
          <div>
            <p className="text-sm font-semibold text-red-800">Please fix the following:</p>
            <ul className="mt-1">
              {validationErrors.map((err, i) => (
                <li key={i} className="text-xs text-red-600">
                  • {err.message}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Product Type Toggle */}
      <div>
        <label className="text-sm font-medium text-gray-700">Product Type</label>
        <div className="grid grid-cols-2 gap-3 mt-2">
          <button
            type="button"
            onClick={() => setMode('simple')}
            className={`flex items-center gap-2 p-3 rounded-lg border-2 text-sm font-semibold transition ${
              mode === 'simple'
                ? 'border-blue-400 bg-blue-50 text-blue-700'
                : 'border-gray-200 text-gray-500'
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
            className={`flex items-center gap-2 p-3 rounded-lg border-2 text-sm font-semibold transition ${
              mode === 'variant'
                ? 'border-violet-400 bg-violet-50 text-violet-700'
                : 'border-gray-200 text-gray-500'
            }`}
          >
            <Layers size={16} />
            With Variants
          </button>
        </div>
      </div>

      {/* Basic Fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="text-sm font-medium text-gray-700">Product Name *</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            required
            className={fieldError('name') ? inputErrCls : inputCls}
          />
          {fieldError('name') && <p className="text-xs text-red-500 mt-1">{fieldError('name')}</p>}
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700">Category ID</label>
          <input
            name="category_id"
            type="number"
            value={form.category_id}
            onChange={handleChange}
            className={inputCls}
          />
        </div>
      </div>

      {/* Simple product fields */}
      {mode === 'simple' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 p-4 bg-blue-50/30 rounded-lg border border-blue-100">
          <div>
            <label className="text-sm font-medium text-gray-700">SKU *</label>
            <input
              name="sku"
              value={form.sku || ''}
              onChange={handleChange}
              className={fieldError('sku') ? inputErrCls : inputCls}
              placeholder="e.g., FM001"
            />
            {fieldError('sku') && <p className="text-xs text-red-500 mt-1">{fieldError('sku')}</p>}
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Price *</label>
            <input
              name="price"
              type="number"
              step="0.01"
              min="0"
              value={form.price || ''}
              onChange={handleChange}
              className={fieldError('price') ? inputErrCls : inputCls}
              placeholder="0.00"
            />
            {fieldError('price') && (
              <p className="text-xs text-red-500 mt-1">{fieldError('price')}</p>
            )}
          </div>
        </div>
      )}

      {/* Variant fields */}
      {mode === 'variant' && (
        <div className="space-y-3 p-4 bg-violet-50/30 rounded-lg border border-violet-100">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-violet-700 uppercase">Variants</span>
            <button
              type="button"
              onClick={addVariant}
              className="flex items-center gap-1 px-3 py-1 bg-violet-600 text-white rounded text-xs font-bold hover:bg-violet-700"
            >
              <Plus size={12} />
              Add
            </button>
          </div>
          {form.variants?.map((v, idx) => (
            <div key={idx} className="p-3 bg-white border rounded-lg space-y-2 relative group">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-violet-600">#{idx + 1}</span>
                {(form.variants?.length || 0) > 1 && (
                  <button
                    type="button"
                    onClick={() => removeVariant(idx)}
                    className="p-1 text-gray-300 hover:text-red-500"
                  >
                    <Trash2 size={12} />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input
                  value={v.name}
                  onChange={(e) => updateVariant(idx, 'name', e.target.value)}
                  className={fieldError(`variants.${idx}.name`) ? inputErrCls : inputCls}
                  placeholder="Name *"
                />
                <input
                  value={v.sku}
                  onChange={(e) => updateVariant(idx, 'sku', e.target.value)}
                  className={fieldError(`variants.${idx}.sku`) ? inputErrCls : inputCls}
                  placeholder="SKU *"
                />
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={v.price}
                  onChange={(e) => updateVariant(idx, 'price', e.target.value)}
                  className={fieldError(`variants.${idx}.price`) ? inputErrCls : inputCls}
                  placeholder="Price *"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Status */}
      <div>
        <label className="text-sm font-medium text-gray-700">Status</label>
        <select
          name="status"
          value={form.status}
          onChange={handleChange}
          className={inputCls}
        >
          <option value="ACTIVE">ACTIVE</option>
          <option value="INACTIVE">INACTIVE</option>
        </select>
      </div>

      {/* Description */}
      <div>
        <label className="text-sm font-medium text-gray-700">Description</label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          rows={4}
          className={inputCls}
        />
      </div>

      <div className="flex justify-end gap-3 pt-6 border-t">
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
        >
          {loading ? 'Adding...' : 'Add Product'}
        </button>
      </div>
    </form>
  );
}
