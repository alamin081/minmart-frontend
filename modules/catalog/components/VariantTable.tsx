/**
 * VariantTable — Displays variants inside Product Detail
 * ============================================================
 * Phase 2: Unit display column, MRP strike-through pricing, discount badges
 */
'use client';

import { useState } from 'react';
import { Plus, Edit, Trash2, Star, Barcode, Tag } from 'lucide-react';
import type { ProductVariant, CreateVariantRequest } from '@/types/product.types';
import { formatVariantUnit, getCompareDiscount } from '@/types/product.types';
import { useVariants, useCreateVariant, useUpdateVariant, useDeleteVariant } from '../hooks/useVariants';
import { VariantModal } from './VariantModal';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';

interface VariantTableProps {
  productId: number;
}

export function VariantTable({ productId }: VariantTableProps) {
  const { data: variants, isLoading } = useVariants(productId);
  const createMut = useCreateVariant();
  const updateMut = useUpdateVariant();
  const deleteMut = useDeleteVariant();

  const [modal, setModal] = useState<{ open: boolean; variant: ProductVariant | null }>({ open: false, variant: null });
  const [deleteTarget, setDeleteTarget] = useState<ProductVariant | null>(null);

  const handleCreate = (data: CreateVariantRequest) => {
    createMut.mutate({ productId, data }, { onSuccess: () => setModal({ open: false, variant: null }) });
  };

  const handleUpdate = (data: CreateVariantRequest) => {
    if (!modal.variant) return;
    updateMut.mutate(
      { productId, variantId: modal.variant.id, data },
      { onSuccess: () => setModal({ open: false, variant: null }) },
    );
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteMut.mutate(
      { productId, variantId: deleteTarget.id },
      { onSuccess: () => setDeleteTarget(null) },
    );
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 p-12 flex items-center justify-center">
        <div className="flex items-center gap-3 text-gray-400">
          <div className="w-5 h-5 border-2 border-gray-300 border-t-violet-500 rounded-full animate-spin" />
          <span className="text-sm">Loading variants...</span>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <Tag className="text-violet-500" size={20} /> Variants
              <span className="text-sm font-normal text-gray-400 ml-1">({variants?.length || 0})</span>
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">Each variant is a sellable unit with its own price, SKU &amp; unit</p>
          </div>
          <button
            onClick={() => setModal({ open: true, variant: null })}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-violet-600 to-violet-500 text-white rounded-xl text-sm font-bold hover:from-violet-700 hover:to-violet-600 transition-all shadow-lg shadow-violet-200"
          >
            <Plus size={16} /> Add Variant
          </button>
        </div>

        {/* Table or Empty */}
        {!variants || variants.length === 0 ? (
          <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-16 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-violet-50 flex items-center justify-center">
              <Tag className="text-violet-400" size={28} />
            </div>
            <h4 className="text-sm font-bold text-gray-700">No variants yet</h4>
            <p className="text-xs text-gray-400 mt-1 max-w-xs mx-auto">
              Add your first variant to make this product sellable. Each variant has its own price, SKU, and unit size.
            </p>
            <button
              onClick={() => setModal({ open: true, variant: null })}
              className="mt-4 px-5 py-2.5 bg-violet-600 text-white rounded-xl text-sm font-bold hover:bg-violet-700 transition-colors"
            >
              <Plus size={14} className="inline mr-1" /> Create First Variant
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3.5">Variant</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3.5">Size / Unit</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3.5">SKU</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3.5">Price</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3.5">Barcode</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3.5">Status</th>
                    <th className="text-right text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3.5">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {variants.map((v) => {
                    const unitDisplay = formatVariantUnit(v);
                    const hasDiscount = v.compare_at_price != null && Number(v.compare_at_price) > Number(v.price);
                    const discountPct = hasDiscount ? getCompareDiscount(Number(v.compare_at_price), Number(v.price)) : 0;

                    return (
                      <tr key={v.id} className="border-b border-gray-50 hover:bg-violet-50/30 transition-colors">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold ${v.is_default ? 'bg-violet-100 text-violet-600' : 'bg-gray-100 text-gray-500'}`}>
                              {v.is_default ? <Star size={14} /> : v.name.charAt(0)}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-gray-800">{v.name}</p>
                              {v.is_default && <span className="text-[10px] font-bold text-violet-600 uppercase">Default</span>}
                            </div>
                          </div>
                        </td>
                        {/* Size / Unit column */}
                        <td className="px-5 py-4">
                          <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-violet-50 text-violet-700">
                            {unitDisplay}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <code className="text-xs text-gray-500 bg-gray-50 px-2 py-1 rounded-lg font-mono">{v.sku}</code>
                        </td>
                        {/* Price column with MRP strike-through */}
                        <td className="px-5 py-4">
                          <div>
                            {hasDiscount && (
                              <div className="text-xs text-gray-400 line-through">
                                ৳{Number(v.compare_at_price).toLocaleString()}
                              </div>
                            )}
                            <div className={`text-sm font-bold ${hasDiscount ? 'text-emerald-700' : 'text-gray-800'}`}>
                              ৳{Number(v.price).toLocaleString()}
                            </div>
                            {hasDiscount && discountPct > 0 && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-red-50 text-red-600 inline-block mt-0.5">
                                {discountPct}% OFF
                              </span>
                            )}
                            {v.discount_price && !hasDiscount && (
                              <div className="text-xs text-emerald-600 font-semibold">
                                Sale: ৳{Number(v.discount_price).toLocaleString()}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          {v.barcode ? (
                            <span className="text-xs text-gray-500 flex items-center gap-1 font-mono">
                              <Barcode size={12} className="text-gray-400" /> {v.barcode}
                            </span>
                          ) : <span className="text-xs text-gray-300">—</span>}
                        </td>
                        <td className="px-5 py-4">
                          <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${v.is_active !== false ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                            {v.is_active !== false ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-1">
                            <button onClick={() => setModal({ open: true, variant: v })} className="p-2 rounded-lg hover:bg-violet-100 text-gray-400 hover:text-violet-600 transition-colors">
                              <Edit size={15} />
                            </button>
                            <button onClick={() => setDeleteTarget(v)} className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600 transition-colors">
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {modal.open && (
        <VariantModal
          variant={modal.variant}
          onSubmit={modal.variant ? handleUpdate : handleCreate}
          onClose={() => setModal({ open: false, variant: null })}
          loading={createMut.isPending || updateMut.isPending}
        />
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Variant"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
        loading={deleteMut.isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
