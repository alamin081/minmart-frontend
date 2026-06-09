/**
 * VariantsStep — Step 2 of product creation wizard (REQUIRED)
 * Quick add templates + inline variant form list
 */
'use client';

import { Plus, Layers } from 'lucide-react';
import { VariantForm, EMPTY_VARIANT, type VariantFormValues } from './VariantForm';
import { QuickAddTemplates } from './QuickAddTemplates';
import { UNIT_LABELS, type UnitType } from '@/types/product.types';

interface VariantsStepProps {
  variants: VariantFormValues[];
  productName: string;
  onChange: (variants: VariantFormValues[]) => void;
  errors?: Record<string, string>;
}

export function VariantsStep({ variants, productName, onChange, errors = {} }: VariantsStepProps) {
  const addVariant = () => {
    const newVariant = { ...EMPTY_VARIANT };
    // First variant auto-set as default
    if (variants.length === 0) {
      newVariant.is_default = true;
    }
    onChange([...variants, newVariant]);
  };

  const updateVariant = (index: number, field: string, value: unknown) => {
    const updated = [...variants];
    updated[index] = { ...updated[index], [field]: value };

    // If setting as default, unset all others
    if (field === 'is_default' && value === true) {
      updated.forEach((v, i) => {
        if (i !== index) updated[i] = { ...v, is_default: false };
      });
    }

    onChange(updated);
  };

  const removeVariant = (index: number) => {
    const updated = variants.filter((_, i) => i !== index);
    // If removed variant was default and there are still variants, set first as default
    if (variants[index].is_default && updated.length > 0) {
      updated[0] = { ...updated[0], is_default: true };
    }
    onChange(updated);
  };

  const handleQuickAdd = (templateVariants: Array<{ quantity: number; unit: UnitType }>) => {
    const newVariants: VariantFormValues[] = templateVariants.map((tv, idx) => ({
      ...EMPTY_VARIANT,
      name: `${tv.quantity} ${UNIT_LABELS[tv.unit]}`,
      quantity: String(tv.quantity),
      unit: tv.unit,
      is_default: variants.length === 0 && idx === 0,
    }));
    onChange([...variants, ...newVariants]);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-violet-50 to-white flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide">
              Variants <span className="text-red-500">*</span>
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Each variant is a sellable unit with its own SKU, price &amp; unit size. At least 1 required.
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
          {/* Quick Add Templates */}
          <QuickAddTemplates onSelectTemplate={handleQuickAdd} onAddCustom={addVariant} />

          {/* Variant list */}
          {variants.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Layers size={40} className="mx-auto mb-3 opacity-40" />
              <p className="text-sm font-semibold">No variants added yet</p>
              <p className="text-xs mt-1">Click &quot;Add Variant&quot; or use a template above to get started</p>
              {errors['variants'] && (
                <p className="text-xs text-red-500 mt-3 font-semibold">{errors['variants']}</p>
              )}
            </div>
          ) : (
            variants.map((variant, idx) => (
              <VariantForm
                key={idx}
                index={idx}
                variant={variant}
                productName={productName}
                onChange={updateVariant}
                onRemove={removeVariant}
                errors={errors}
              />
            ))
          )}
        </div>
      </div>

      {/* Variant Summary */}
      {variants.length > 0 && (
        <div className="bg-violet-50 rounded-xl border border-violet-100 p-4">
          <p className="text-xs font-bold text-violet-700 uppercase tracking-wide mb-2">Variant Summary</p>
          <div className="flex flex-wrap gap-2">
            {variants.map((v, idx) => {
              const label = v.quantity && v.unit
                ? `${v.quantity} ${UNIT_LABELS[v.unit as UnitType] || v.unit}`
                : v.name || `Variant #${idx + 1}`;
              const priceLabel = v.price ? `৳${v.price}` : 'No price';
              return (
                <div
                  key={idx}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border ${
                    v.is_default
                      ? 'bg-amber-50 border-amber-200 text-amber-800'
                      : 'bg-white border-gray-200 text-gray-700'
                  }`}
                >
                  {v.is_default && <span className="text-amber-500">★</span>}
                  <span className="font-bold">{label}</span>
                  <span className="text-gray-400">—</span>
                  {v.compare_at_price && Number(v.compare_at_price) > Number(v.price) && (
                    <span className="line-through text-gray-400">৳{v.compare_at_price}</span>
                  )}
                  <span className={v.compare_at_price && Number(v.compare_at_price) > Number(v.price) ? 'text-emerald-600' : ''}>
                    {priceLabel}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
