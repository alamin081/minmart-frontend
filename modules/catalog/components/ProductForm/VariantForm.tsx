/**
 * VariantForm — Single variant inline form with all fields
 * Used inside VariantsStep for adding/editing individual variants
 */
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Trash2, Star, RefreshCw, Check, AlertCircle } from 'lucide-react';
import { UnitSelector } from '@/components/shared/UnitSelector';
import { UnitType, UNIT_LABELS, INTEGER_ONLY_UNITS, calculateDiscountPercent } from '@/types/product.types';
import { generateSku } from '@/lib/validations/product.schema';
import { useCheckSku } from '@/modules/catalog/hooks/useVariants';

export interface VariantFormValues {
  name: string;
  sku: string;
  barcode: string;
  price: string;
  compare_at_price: string;
  cost_price: string;
  quantity: string;
  unit: string;
  is_default: boolean;
  is_active: boolean;
}

export const EMPTY_VARIANT: VariantFormValues = {
  name: '',
  sku: '',
  barcode: '',
  price: '',
  compare_at_price: '',
  cost_price: '',
  quantity: '',
  unit: '',
  is_default: false,
  is_active: true,
};

interface VariantFormProps {
  index: number;
  variant: VariantFormValues;
  productName: string;
  onChange: (index: number, field: string, value: unknown) => void;
  onRemove: (index: number) => void;
  errors?: Record<string, string>;
}

export function VariantForm({ index, variant, productName, onChange, onRemove, errors = {} }: VariantFormProps) {
  const [skuInput, setSkuInput] = useState(variant.sku);
  const [skuDebounced, setSkuDebounced] = useState('');

  // Debounce SKU for uniqueness check
  useEffect(() => {
    const timer = setTimeout(() => setSkuDebounced(skuInput), 500);
    return () => clearTimeout(timer);
  }, [skuInput]);

  const { data: skuCheck, isFetching: skuChecking } = useCheckSku(skuDebounced);

  // Sync sku changes
  useEffect(() => {
    setSkuInput(variant.sku);
  }, [variant.sku]);

  const handleSkuChange = (value: string) => {
    setSkuInput(value);
    onChange(index, 'sku', value);
  };

  // Auto-generate SKU
  const autoGenerateSku = () => {
    const qty = variant.quantity ? Number(variant.quantity) : undefined;
    const sku = generateSku(productName, qty, variant.unit);
    handleSkuChange(sku);
  };

  // Auto-generate name from quantity + unit
  const updateAutoName = useCallback((qty: string, unit: string) => {
    if (qty && unit) {
      const label = UNIT_LABELS[unit as UnitType] || unit.toUpperCase();
      onChange(index, 'name', `${qty} ${label}`);
    }
  }, [index, onChange]);

  // Computed values
  const price = parseFloat(variant.price) || 0;
  const comparePrice = parseFloat(variant.compare_at_price) || 0;
  const costPrice = parseFloat(variant.cost_price) || 0;
  const discount = calculateDiscountPercent(comparePrice, price);
  const profit = price > 0 && costPrice > 0 ? price - costPrice : 0;
  const profitPercent = costPrice > 0 ? Math.round((profit / price) * 100) : 0;
  const isIntUnit = variant.unit !== '' && INTEGER_ONLY_UNITS.includes(variant.unit as UnitType);

  const inputBase = 'w-full px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 transition-all';
  const inputOk = `${inputBase} border-gray-200 focus:border-violet-400 focus:ring-violet-100`;
  const inputErr = `${inputBase} border-red-300 focus:border-red-400 focus:ring-red-100 bg-red-50/30`;

  const fieldErr = (field: string) => errors[`variants.${index}.${field}`];

  return (
    <div className="border border-gray-100 rounded-xl p-5 bg-gray-50/30 space-y-4 relative group hover:border-violet-100 transition-colors">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-violet-600 uppercase tracking-wide">
            Variant #{index + 1}
          </span>
          {/* Unit preview badge */}
          {variant.quantity && variant.unit && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-violet-100 text-violet-700">
              {variant.quantity} {UNIT_LABELS[variant.unit as UnitType] || variant.unit}
            </span>
          )}
          {/* Discount badge */}
          {discount > 0 && (
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-red-50 text-red-600">
              {discount}% OFF
            </span>
          )}
          {/* Profit badge */}
          {profit > 0 && (
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-600">
              ৳{profit} / {profitPercent}%
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => onRemove(index)}
          className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
          title="Remove variant"
        >
          <Trash2 size={14} />
        </button>
      </div>

      {/* Row 1: Quantity + Unit + Name */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">
            Quantity <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            step={isIntUnit ? '1' : '0.001'}
            min="0"
            value={variant.quantity}
            onChange={(e) => {
              onChange(index, 'quantity', e.target.value);
              updateAutoName(e.target.value, variant.unit);
            }}
            placeholder="e.g., 500"
            className={fieldErr('quantity') ? inputErr : inputOk}
          />
          {fieldErr('quantity') && <p className="text-xs text-red-500 mt-1">{fieldErr('quantity')}</p>}
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">
            Unit <span className="text-red-500">*</span>
          </label>
          <UnitSelector
            value={variant.unit}
            onChange={(u) => {
              onChange(index, 'unit', u);
              updateAutoName(variant.quantity, u);
            }}
            error={!!fieldErr('unit')}
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-gray-600 mb-1">
            Display Name
          </label>
          <input
            value={variant.name}
            onChange={(e) => onChange(index, 'name', e.target.value)}
            placeholder="Auto-generated from quantity + unit"
            className={inputOk}
          />
        </div>
      </div>

      {/* Row 2: SKU + Pricing */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">
            SKU <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              value={skuInput}
              onChange={(e) => handleSkuChange(e.target.value)}
              placeholder="e.g., FM500"
              className={`${fieldErr('sku') ? inputErr : inputOk} pr-16`}
            />
            <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-1">
              {/* SKU status indicator */}
              {skuChecking && <div className="w-3.5 h-3.5 border-2 border-violet-400 border-t-transparent rounded-full animate-spin" />}
              {!skuChecking && skuDebounced && skuCheck && (
                skuCheck.available
                  ? <Check size={14} className="text-emerald-500" />
                  : <AlertCircle size={14} className="text-red-500" />
              )}
              {/* Auto-generate button */}
              <button
                type="button"
                onClick={autoGenerateSku}
                className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-violet-600 transition-colors"
                title="Auto-generate SKU"
              >
                <RefreshCw size={12} />
              </button>
            </div>
          </div>
          {fieldErr('sku') && <p className="text-xs text-red-500 mt-1">{fieldErr('sku')}</p>}
          {!skuChecking && skuDebounced && skuCheck && !skuCheck.available && (
            <p className="text-xs text-red-500 mt-1">SKU already in use</p>
          )}
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">
            MRP (৳)
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={variant.compare_at_price}
            onChange={(e) => onChange(index, 'compare_at_price', e.target.value)}
            placeholder="Original"
            className={fieldErr('compare_at_price') ? inputErr : inputOk}
          />
          {fieldErr('compare_at_price') && <p className="text-xs text-red-500 mt-1">{fieldErr('compare_at_price')}</p>}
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
            onChange={(e) => onChange(index, 'price', e.target.value)}
            placeholder="Selling"
            className={fieldErr('price') ? inputErr : inputOk}
          />
          {fieldErr('price') && <p className="text-xs text-red-500 mt-1">{fieldErr('price')}</p>}
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">
            Cost Price (৳)
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={variant.cost_price}
            onChange={(e) => onChange(index, 'cost_price', e.target.value)}
            placeholder="Optional"
            className={inputOk}
          />
        </div>
      </div>

      {/* Row 3: Barcode + Default + Active toggles */}
      <div className="flex items-center gap-4 flex-wrap">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-semibold text-gray-600 mb-1">Barcode</label>
          <input
            value={variant.barcode}
            onChange={(e) => onChange(index, 'barcode', e.target.value)}
            placeholder="Optional"
            className={inputOk}
          />
        </div>
        <div className="pt-5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChange(index, 'is_default', !variant.is_default)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
              variant.is_default
                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                : 'bg-gray-50 text-gray-400 border border-gray-100 hover:border-gray-200'
            }`}
          >
            <Star size={12} className={variant.is_default ? 'fill-amber-400' : ''} />
            Default
          </button>
          <button
            type="button"
            onClick={() => onChange(index, 'is_active', !variant.is_active)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
              variant.is_active
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-gray-50 text-gray-400 border border-gray-100 hover:border-gray-200'
            }`}
          >
            {variant.is_active ? 'Active' : 'Inactive'}
          </button>
        </div>
      </div>
    </div>
  );
}
