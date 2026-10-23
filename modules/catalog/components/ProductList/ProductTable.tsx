/**
 * ProductTable — Data table for product list with checkboxes, sorting, skeleton
 * Columns: checkbox, product, category, price/unit, variants, stock, tags, status, actions
 */
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Package, Eye, Edit, Trash2, RotateCcw, MoreHorizontal,
  ArrowUpDown, ArrowUp, ArrowDown, Tag, Settings,
} from 'lucide-react';
import { VariantDisplay } from '@/components/shared/VariantDisplay';
import { TagBadgeList } from '@/components/shared/TagBadge';
import { formatVariantUnit, type Product } from '@/types/product.types';
import { env } from '@/config/env';

const API_URL = env.BACKEND_DIRECT_URL;

interface ProductTableProps {
  products: Product[];
  loading: boolean;
  error?: string;
  selectedIds: number[];
  onSelectionChange: (ids: number[]) => void;
  sortBy: string;
  sortOrder: 'ASC' | 'DESC';
  onSortChange: (field: string) => void;
  onDelete: (product: Product) => void;
  onRestore: (id: number) => void;
  /** Base dashboard path (e.g. '/dashboard/admin' or '/dashboard/super-admin'). Defaults to '/dashboard/admin'. */
  basePath?: string;
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    ACTIVE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    DRAFT: 'bg-amber-50 text-amber-700 border-amber-200',
    ARCHIVED: 'bg-gray-100 text-gray-500 border-gray-200',
    INACTIVE: 'bg-gray-100 text-gray-500 border-gray-200',
  };
  return (
    <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${map[status] || map.INACTIVE}`}>
      {status}
    </span>
  );
}

// Skeleton rows
function SkeletonRows({ count }: { count: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <tr key={i} className="border-b border-gray-50 animate-pulse">
          <td className="px-4 py-4"><div className="w-4 h-4 bg-gray-100 rounded" /></td>
          <td className="px-5 py-4"><div className="flex items-center gap-3"><div className="w-10 h-10 bg-gray-100 rounded-xl" /><div><div className="h-4 bg-gray-100 rounded w-36 mb-1" /><div className="h-3 bg-gray-100 rounded w-20" /></div></div></td>
          <td className="px-5 py-4"><div className="h-3 bg-gray-100 rounded w-20" /></td>
          <td className="px-5 py-4"><div className="h-4 bg-gray-100 rounded w-28" /></td>
          <td className="px-5 py-4"><div className="h-5 bg-gray-100 rounded-full w-8" /></td>
          <td className="px-5 py-4"><div className="h-4 bg-gray-100 rounded w-16" /></td>
          <td className="px-5 py-4"><div className="flex gap-1"><div className="h-5 bg-gray-100 rounded-full w-14" /><div className="h-5 bg-gray-100 rounded-full w-14" /></div></td>
          <td className="px-5 py-4"><div className="h-5 bg-gray-100 rounded-full w-16" /></td>
          <td className="px-5 py-4"><div className="h-5 bg-gray-100 rounded w-20 ml-auto" /></td>
        </tr>
      ))}
    </>
  );
}

export function ProductTable({
  products, loading, error,
  selectedIds, onSelectionChange,
  sortBy, sortOrder, onSortChange,
  onDelete, onRestore,
  basePath = '/dashboard/admin',
}: ProductTableProps) {
  const router = useRouter();
  const [openMenu, setOpenMenu] = useState<number | null>(null);

  const allSelected = products.length > 0 && selectedIds.length === products.length;
  const someSelected = selectedIds.length > 0 && !allSelected;

  const toggleAll = () => {
    if (allSelected) onSelectionChange([]);
    else onSelectionChange(products.map(p => p.id));
  };

  const toggleOne = (id: number) => {
    if (selectedIds.includes(id)) onSelectionChange(selectedIds.filter(x => x !== id));
    else onSelectionChange([...selectedIds, id]);
  };

  const SortHeader = ({ field, label, className = '' }: { field: string; label: string; className?: string }) => (
    <th
      onClick={() => onSortChange(field)}
      className={`text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4 cursor-pointer hover:text-gray-700 select-none ${className}`}
    >
      <span className="flex items-center gap-1">
        {label}
        {sortBy === field ? (
          sortOrder === 'ASC' ? <ArrowUp size={12} /> : <ArrowDown size={12} />
        ) : (
          <ArrowUpDown size={12} className="opacity-30" />
        )}
      </span>
    </th>
  );

  if (error) {
    return (
      <div className="bg-white rounded-2xl border border-red-200 p-16 text-center">
        <p className="text-red-600 font-semibold">Failed to load products</p>
        <p className="text-sm text-red-400 mt-1">{error}</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
              <th className="px-4 py-4 w-10">
                <input
                  type="checkbox"
                  checked={allSelected}
                  ref={(el) => { if (el) el.indeterminate = someSelected; }}
                  onChange={toggleAll}
                  className="w-4 h-4 rounded border-gray-300 text-violet-600 focus:ring-violet-500"
                />
              </th>
              <SortHeader field="name" label="Product" />
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">Category</th>
              <SortHeader field="price" label="Default Price / Size" />
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">Variants</th>
              <SortHeader field="stock" label="Stock" />
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">Tags</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">Status</th>
              <th className="text-right text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <SkeletonRows count={8} />
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={9} className="text-center py-16">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gray-50 flex items-center justify-center">
                    <Package className="text-gray-300" size={28} />
                  </div>
                  <p className="text-sm font-semibold text-gray-500">No products found</p>
                  <p className="text-xs text-gray-400 mt-1">Try adjusting your filters or create a new product</p>
                </td>
              </tr>
            ) : (
              products.map((p) => {
                const firstVariant = p.variants?.[0];
                const variantCount = p.variants?.length || 0;
                const sizePreview = (p.variants || []).slice(0, 3).map(v => formatVariantUnit(v)).join(', ');
                const moreSizes = variantCount > 3 ? ` +${variantCount - 3}` : '';
                const tags = p.tags?.map((t: any) => t.tag || t) || [];
                const isSelected = selectedIds.includes(p.id);

                return (
                  <tr
                    key={p.id}
                    className={`border-b border-gray-50 hover:bg-violet-50/20 transition-colors cursor-pointer ${isSelected ? 'bg-violet-50/30' : ''}`}
                    onClick={() => router.push(`${basePath}/products/${p.id}`)}
                  >
                    {/* Checkbox */}
                    <td className="px-4 py-4" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleOne(p.id)}
                        className="w-4 h-4 rounded border-gray-300 text-violet-600 focus:ring-violet-500"
                      />
                    </td>

                    {/* Product name + image + slug */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gray-100 overflow-hidden shrink-0 border border-gray-200">
                          {p.images && p.images.length > 0 ? (
                            <img
                              src={`${API_URL}/product-images/file/${p.images[0].id}`}
                              alt={p.name}
                              className="w-full h-full object-cover"
                              loading="lazy"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Package className="text-gray-300" size={16} />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-gray-800 truncate max-w-[220px]">{p.name}</p>
                          {p.slug && <p className="text-[11px] text-gray-400 truncate">/{p.slug}</p>}
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="px-5 py-4">
                      <span className="text-sm text-gray-600">{p.category?.name || <span className="text-gray-300 italic">None</span>}</span>
                    </td>

                    {/* Default Price / Size */}
                    <td className="px-5 py-4">
                      {firstVariant ? (
                        <VariantDisplay variant={firstVariant} size="sm" />
                      ) : (
                        <span className="text-xs text-gray-300 italic">No variants</span>
                      )}
                    </td>

                    {/* Variant count */}
                    <td className="px-5 py-4">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <Tag size={13} className="text-violet-400" />
                          <span className="text-sm font-semibold text-violet-600">{variantCount}</span>
                        </div>
                        {sizePreview && (
                          <p className="text-[10px] text-gray-400 mt-0.5 truncate max-w-[140px]">
                            {sizePreview}{moreSizes}
                          </p>
                        )}
                      </div>
                    </td>

                    {/* Stock - placeholder since stock lives in inventory */}
                    <td className="px-5 py-4">
                      <span className="text-xs text-gray-400">—</span>
                    </td>

                    {/* Tags */}
                    <td className="px-5 py-4">
                      {tags.length > 0 ? (
                        <TagBadgeList tags={tags} size="sm" maxDisplay={2} />
                      ) : (
                        <span className="text-xs text-gray-300">—</span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="px-5 py-4"><StatusBadge status={p.status} /></td>

                    {/* Actions */}
                    <td className="px-5 py-4" onClick={(e) => e.stopPropagation()}>
                      <div className="relative flex items-center justify-end">
                        <button
                          onClick={() => setOpenMenu(openMenu === p.id ? null : p.id)}
                          className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
                        >
                          <MoreHorizontal size={16} />
                        </button>
                        {openMenu === p.id && (
                          <>
                            <div className="fixed inset-0 z-40" onClick={() => setOpenMenu(null)} />
                            <div className="absolute right-0 top-full z-50 mt-1 w-40 bg-white border border-gray-200 rounded-xl shadow-lg py-1">
                              <Link
                                href={`${basePath}/products/${p.id}`}
                                className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                onClick={() => setOpenMenu(null)}
                              >
                                <Eye size={14} /> View
                              </Link>
                              <Link
                                href={`${basePath}/products/${p.id}/edit`}
                                className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                onClick={() => setOpenMenu(null)}
                              >
                                <Edit size={14} /> Edit
                              </Link>
                              <Link
                                href={`${basePath}/products/${p.id}/display`}
                                className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                onClick={() => setOpenMenu(null)}
                              >
                                <Settings size={14} /> Manage Display
                              </Link>
                              <hr className="my-1 border-gray-100" />
                              {p.deleted_at ? (
                                <button
                                  onClick={() => { onRestore(p.id); setOpenMenu(null); }}
                                  className="flex items-center gap-2 px-3 py-2 text-sm text-violet-600 hover:bg-violet-50 w-full"
                                >
                                  <RotateCcw size={14} /> Restore
                                </button>
                              ) : (
                                <button
                                  onClick={() => { onDelete(p); setOpenMenu(null); }}
                                  className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 w-full"
                                >
                                  <Trash2 size={14} /> Delete
                                </button>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
