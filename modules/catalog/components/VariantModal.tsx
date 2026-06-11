/**
 * VariantModal — Create/Edit variant with Unit System support
 * ============================================================
 * Phase 2: Quantity + Unit selector, MRP/compare_at_price, discount preview
 */
'use client';

import { useState, useEffect } from 'react';
import { X, Save, Loader2, Package, Zap } from 'lucide-react';
import type { ProductVariant, CreateVariantRequest } from '@/types/product.types';
import {
  UnitType, UNIT_LABELS, UNIT_GROUPS, INTEGER_ONLY_UNITS,
  formatVariantUnit, getCompareDiscount,
} from '@/types/product.types';

interface VariantModalProps {
  variant?: ProductVariant | null;
  onSubmit: (data: CreateVariantRequest) => void;
  onClose: () => void;
  loading?: boolean;
}

export function VariantModal({ variant, onSubmit, onClose, loading }: VariantModalProps) {
  const isEdit = !!variant;
  const [form, setForm] = useState<{
    name: string;
    quantity: string;
    unit: UnitType | '';
    sku: string;
    barcode: string;
    price: string;
    compare_at_price: string;
    discount_price: string;
    cost_price: string;
    weight: string;
    is_default: boolean;
    is_active: boolean;
  }>({
    name: '', quantity: '1', unit: UnitType.KG,
    sku: '', barcode: '',
    price: '', compare_at_price: '', discount_price: '', cost_price: '',
    weight: '', is_default: false, is_active: true,
  });

  useEffect(() => {
    if (variant) {
      setForm({
        name: variant.name || '',
        quantity: variant.quantity != null ? String(variant.quantity) : '',
        unit: variant.unit || '',
        sku: variant.sku || '',
        barcode: variant.barcode || '',
        price: variant.price != null ? String(Number(variant.price)) : '',
        compare_at_price: variant.compare_at_price != null ? String(Number(variant.compare_at_price)) : '',
        discount_price: variant.discount_price != null ? String(Number(variant.discount_price)) : '',
        cost_price: variant.cost_price != null ? String(Number(variant.cost_price)) : '',
        weight: variant.weight != null ? String(Number(variant.weight)) : '',
        is_default: variant.is_default || false,
        is_active: variant.is_active !== false,
      });
    }
  }, [variant]);

  const update = (key: string, value: unknown) => setForm((p) => ({ ...p, [key]: value }));

  // Computed values
  const priceNum = parseFloat(form.price) || 0;
  const compareNum = parseFloat(form.compare_at_price) || 0;
  const discountPercent = getCompareDiscount(compareNum, priceNum);
  const isIntegerUnit = form.unit !== '' && INTEGER_ONLY_UNITS.includes(form.unit as UnitType);

  // Preview text
  const previewUnit =
    form.quantity && form.unit
      ? `${form.quantity} ${UNIT_LABELS[form.unit as UnitType] || ''}`
      : form.name || '—';

  // Auto-generate variant name from quantity + unit
  const autoName = () => {
    if (form.quantity && form.unit) {
      return `${form.quantity} ${UNIT_LABELS[form.unit as UnitType] || form.unit}`;
    }
    return form.name;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = form.name.trim() || autoName();
    const payload: CreateVariantRequest = {
      name: finalName,
      sku: form.sku.trim(),
      price: Number(form.price),
    };

    // Unit system fields
    const qty = parseFloat(form.quantity);
    if (!isNaN(qty) && qty > 0) payload.quantity = qty;
    if (form.unit) payload.unit = form.unit as UnitType;

    // Pricing
    const cmp = parseFloat(form.compare_at_price);
    if (!isNaN(cmp) && cmp > 0) payload.compare_at_price = cmp;
    if (form.discount_price) payload.discount_price = Number(form.discount_price);
    if (form.cost_price) payload.cost_price = Number(form.cost_price);
    if (form.weight) payload.weight = Number(form.weight);
    if (form.barcode?.trim()) payload.barcode = form.barcode.trim();
    if (form.is_default) payload.is_default = true;
    payload.is_active = form.is_active;

    onSubmit(payload);
  };

  const inputCls =
    'w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition-all placeholder:text-gray-300';

  // Validation
  const qtyError = (() => {
    const qty = parseFloat(form.quantity);
    if (form.quantity && !isNaN(qty)) {
      if (qty <= 0) return 'Must be > 0';
      if (isIntegerUnit && qty % 1 !== 0) return 'Must be a whole number';
    }
    return '';
  })();
  const compareError =
    compareNum > 0 && priceNum > 0 && compareNum < priceNum
      ? 'MRP must be ≥ selling price'
      : '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-xl mx-4 shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-violet-50 to-white rounded-t-2xl sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center">
              <Package className="text-violet-600" size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-800">
                {isEdit ? 'Edit Variant' : 'Add Variant'}
              </h2>
              <p className="text-xs text-gray-400">
                Sellable unit with quantity, unit &amp; pricing
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-gray-100 transition-colors"
          >
            <X size={18} className="text-gray-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* ─── Quantity + Unit (Primary) ─── */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Size / Quantity <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <input
                  type="number"
                  step={isIntegerUnit ? '1' : '0.001'}
                  min="0"
                  value={form.quantity}
                  onChange={(e) => update('quantity', e.target.value)}
                  placeholder="e.g., 500"
                  required
                  className={`${inputCls} ${qtyError ? '!border-red-300 !focus:border-red-400 !focus:ring-red-100' : ''}`}
                />
                {qtyError && (
                  <p className="text-[11px] text-red-500 mt-1">{qtyError}</p>
                )}
              </div>
              <select
                value={form.unit}
                onChange={(e) => update('unit', e.target.value)}
                required
                className={inputCls}
              >
                <option value="" disabled>
                  Select unit
                </option>
                {UNIT_GROUPS.map((group) => (
                  <optgroup key={group.label} label={group.label}>
                    {group.units.map((u) => (
                      <option key={u} value={u}>
                        {UNIT_LABELS[u]}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
          </div>

          {/* ─── Unit Preview ─── */}
          <div className="bg-violet-50/50 border border-violet-100 px-4 py-2.5 rounded-xl flex items-center gap-2">
            <Zap size={14} className="text-violet-400 shrink-0" />
            <span className="text-xs text-gray-500">Display:</span>
            <span className="text-sm font-bold text-violet-700">{previewUnit}</span>
          </div>

          {/* ─── Display Name (Optional) ─── */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Display Name <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <input
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              placeholder={`Auto: "${autoName()}" — or enter custom name`}
              className={inputCls}
            />
            <p className="text-[11px] text-gray-400 mt-1">
              Leave blank to auto-generate from quantity + unit
            </p>
          </div>

          {/* ─── SKU + Barcode ─── */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                SKU <span className="text-red-500">*</span>
              </label>
              <input
                value={form.sku}
                onChange={(e) => update('sku', e.target.value.toUpperCase())}
                placeholder="e.g., RICE-BSH-1KG"
                required
                className={inputCls + ' font-mono'}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Barcode
              </label>
              <input
                value={form.barcode || ''}
                onChange={(e) => update('barcode', e.target.value)}
                placeholder="EAN/UPC barcode"
                className={inputCls + ' font-mono'}
              />
            </div>
          </div>

          {/* ─── Pricing ─── */}
          <div className="border-t border-gray-100 pt-5 space-y-4">
            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wide">
              💰 Pricing
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  MRP / Compare Price
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.compare_at_price}
                  onChange={(e) => update('compare_at_price', e.target.value)}
                  placeholder="Original price"
                  className={`${inputCls} ${compareError ? '!border-red-300' : ''}`}
                />
                {compareError && (
                  <p className="text-[11px] text-red-500 mt-1">{compareError}</p>
                )}
                <p className="text-[10px] text-gray-400 mt-0.5">
                  Strike-through price shown to customer
                </p>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Selling Price (৳) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.price}
                  onChange={(e) => update('price', e.target.value)}
                  placeholder="Customer pays this"
                  required
                  className={inputCls}
                />
              </div>
            </div>

            {/* Discount preview */}
            {discountPercent > 0 && (
              <div className="bg-emerald-50 border border-emerald-100 px-4 py-2.5 rounded-xl flex items-center gap-3">
                <span className="text-lg">💰</span>
                <div>
                  <span className="text-sm font-bold text-emerald-700">
                    {discountPercent}% OFF
                  </span>
                  <span className="text-xs text-emerald-600 ml-2">
                    ৳{compareNum.toLocaleString()} → ৳{priceNum.toLocaleString()}
                  </span>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Cost Price (৳)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.cost_price || ''}
                  onChange={(e) => update('cost_price', e.target.value || '')}
                  placeholder="Optional"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Discount Price
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.discount_price || ''}
                  onChange={(e) => update('discount_price', e.target.value || '')}
                  placeholder="Optional"
                  className={inputCls}
                />
              </div>
            </div>
          </div>

          {/* ─── Status & Default Toggles ─── */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => update('is_default', !form.is_default)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                form.is_default
                  ? 'bg-violet-50 text-violet-700 border-2 border-violet-200'
                  : 'bg-gray-50 text-gray-500 border-2 border-gray-100'
              }`}
            >
              <span>{form.is_default ? '✅' : '⬜'}</span> Default Variant
            </button>
            <button
              type="button"
              onClick={() => update('is_active', !form.is_active)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                form.is_active
                  ? 'bg-emerald-50 text-emerald-700 border-2 border-emerald-200'
                  : 'bg-gray-50 text-gray-500 border-2 border-gray-100'
              }`}
            >
              <span>{form.is_active ? '✅' : '⬜'}</span> Active Variant
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            Product-level pricing syncs from default variant. Inactive variants won't be purchasable.
          </p>

          {/* ─── Actions ─── */}
          <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={
                loading ||
                !form.quantity ||
                !form.unit ||
                !form.sku.trim() ||
                !form.price ||
                !!qtyError ||
                !!compareError
              }
              className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-violet-600 to-violet-500 text-white rounded-xl text-sm font-bold hover:from-violet-700 hover:to-violet-600 disabled:from-gray-300 disabled:to-gray-300 transition-all shadow-lg shadow-violet-200 disabled:shadow-none"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={15} />
              ) : (
                <Save size={15} />
              )}
              {loading ? 'Saving...' : isEdit ? 'Update' : 'Add Variant'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
