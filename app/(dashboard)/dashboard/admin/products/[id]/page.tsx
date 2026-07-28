/**
 * Product Detail Page — 5-tab view
 * Tabs: Variants (default), Details, Images, SEO, Analytics
 * Breadcrumb, Back/Edit/Delete buttons, product summary header
 */
'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ChevronRight, ArrowLeft, Edit, Trash2, Plus, Star, Loader2,
  Package, Tag, Eye, BarChart3, Image as ImageIcon, Search, Globe,
  TrendingUp, DollarSign, ShoppingCart, AlertCircle, Settings,
} from 'lucide-react';
import { useProduct, useDeleteProduct } from '@/modules/catalog/hooks/useProducts';
import { useVariants, useCreateVariant, useUpdateVariant, useDeleteVariant } from '@/modules/catalog/hooks/useVariants';
import { useUpdateTags } from '@/modules/catalog/hooks/useProductTags';
import { useProductImages, useUploadImage, useDeleteImage } from '@/modules/catalog/hooks/useProductImages';
import { VariantDisplay } from '@/components/shared/VariantDisplay';
import { PriceDisplay } from '@/components/shared/PriceDisplay';
import { TagBadge, TagBadgeList } from '@/components/shared/TagBadge';
import { TagSelector } from '@/components/shared/TagSelector';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import {
  formatVariantUnit, calculateDiscountPercent,
  type Product, type ProductVariant,
} from '@/types/product.types';
import { useProductDisplayConfig } from '@/modules/product-display/hooks';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

type TabId = 'variants' | 'details' | 'images' | 'seo' | 'analytics' | 'display';

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'variants', label: 'Variants', icon: <Tag size={16} /> },
  { id: 'details', label: 'Details', icon: <Eye size={16} /> },
  { id: 'images', label: 'Images', icon: <ImageIcon size={16} /> },
  { id: 'seo', label: 'SEO', icon: <Globe size={16} /> },
  { id: 'analytics', label: 'Analytics', icon: <BarChart3 size={16} /> },
  { id: 'display', label: 'Display', icon: <Settings size={16} /> },
];

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    ACTIVE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    DRAFT: 'bg-amber-50 text-amber-700 border-amber-200',
    ARCHIVED: 'bg-gray-100 text-gray-500 border-gray-200',
  };
  return (
    <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${map[status] || map.ARCHIVED}`}>
      {status}
    </span>
  );
}

// ═══════════════════════════════════════════════════════════
// VARIANTS TAB
// ═══════════════════════════════════════════════════════════

function VariantsTab({ product, variants, isLoading }: { product: Product; variants: ProductVariant[]; isLoading: boolean }) {
  const deleteVariantMut = useDeleteVariant();
  const [deleteTarget, setDeleteTarget] = useState<ProductVariant | null>(null);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{variants.length} variant(s)</p>
        <Link
          href={`/dashboard/admin/products/${product.id}/edit`}
          className="flex items-center gap-1.5 px-4 py-2 bg-violet-600 text-white rounded-lg text-xs font-bold hover:bg-violet-700 transition-colors"
        >
          <Plus size={14} /> Add Variant
        </Link>
      </div>

      {variants.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <Tag size={32} className="mx-auto mb-2 opacity-40" />
          <p className="text-sm">No variants yet</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Variant</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Price</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Cost</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Profit</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">SKU</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Status</th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {variants.map((v) => {
                const profit = v.price && v.cost_price ? Number(v.price) - Number(v.cost_price) : 0;
                const profitPct = v.cost_price && Number(v.cost_price) > 0 ? Math.round((profit / Number(v.price)) * 100) : 0;
                const unitDisplay = formatVariantUnit(v);

                return (
                  <tr key={v.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                    {/* Variant name + unit */}
                    <td className="px-5 py-4">
                      <div>
                        <p className="text-sm font-semibold text-gray-800">{v.name || unitDisplay}</p>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-violet-50 text-violet-700">
                          {unitDisplay}
                        </span>
                      </div>
                    </td>

                    {/* Price */}
                    <td className="px-5 py-4">
                      <PriceDisplay
                        price={Number(v.price)}
                        compareAtPrice={v.compare_at_price ? Number(v.compare_at_price) : undefined}
                        size="sm"
                      />
                    </td>

                    {/* Cost */}
                    <td className="px-5 py-4">
                      <span className="text-sm text-gray-600">
                        {v.cost_price ? `৳${Number(v.cost_price).toLocaleString()}` : '—'}
                      </span>
                    </td>

                    {/* Profit */}
                    <td className="px-5 py-4">
                      {profit > 0 ? (
                        <span className="text-sm font-semibold text-emerald-600">
                          ৳{profit.toLocaleString()} / {profitPct}%
                        </span>
                      ) : (
                        <span className="text-sm text-gray-400">—</span>
                      )}
                    </td>

                    {/* SKU */}
                    <td className="px-5 py-4">
                      <code className="text-xs bg-gray-100 px-2 py-1 rounded font-mono text-gray-600">{v.sku}</code>
                    </td>

                    {/* Status */}
                    <td className="px-5 py-4">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        v.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'
                      }`}>
                        {v.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={`/dashboard/admin/products/${product.id}/edit`}
                          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-violet-600 transition-colors"
                        >
                          <Edit size={14} />
                        </Link>
                        <button
                          onClick={() => setDeleteTarget(v)}
                          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete variant confirmation */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Variant"
        message={`Delete variant "${deleteTarget?.name || deleteTarget?.sku}"? This cannot be undone.`}
        confirmText="Delete"
        variant="danger"
        loading={deleteVariantMut.isPending}
        onConfirm={() => {
          if (deleteTarget) {
            deleteVariantMut.mutate(
              { productId: product.id, variantId: deleteTarget.id },
              { onSuccess: () => setDeleteTarget(null) }
            );
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// DETAILS TAB
// ═══════════════════════════════════════════════════════════

function DetailsTab({ product }: { product: Product }) {
  const [editingTags, setEditingTags] = useState(false);
  const [tags, setTags] = useState<string[]>(product.tags?.map((t: any) => t.tag || t) || []);
  const updateTagsMut = useUpdateTags(product.id);

  const saveTags = () => {
    updateTagsMut.mutate(tags, { onSuccess: () => setEditingTags(false) });
  };

  return (
    <div className="space-y-6">
      {/* Description */}
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <h4 className="text-sm font-bold text-gray-700 uppercase tracking-wide mb-3">Description</h4>
        <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
          {product.description || <span className="text-gray-300 italic">No description added</span>}
        </p>
      </div>

      {/* Category & Brand */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h4 className="text-sm font-bold text-gray-700 uppercase tracking-wide mb-3">Category</h4>
          <p className="text-sm text-gray-600">{product.category?.name || '—'}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h4 className="text-sm font-bold text-gray-700 uppercase tracking-wide mb-3">Brand</h4>
          <p className="text-sm text-gray-600">{product.brand?.name || '—'}</p>
        </div>
      </div>

      {/* Tags */}
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-bold text-gray-700 uppercase tracking-wide">Tags</h4>
          <button
            onClick={() => editingTags ? saveTags() : setEditingTags(true)}
            className="text-xs font-semibold text-violet-600 hover:text-violet-700"
          >
            {editingTags ? (updateTagsMut.isPending ? 'Saving...' : 'Save') : 'Edit'}
          </button>
        </div>
        {editingTags ? (
          <TagSelector value={tags} onChange={setTags} />
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {tags.length > 0 ? tags.map(t => <TagBadge key={t} tag={t} />) : <span className="text-sm text-gray-300 italic">No tags</span>}
          </div>
        )}
      </div>

      {/* Timestamps */}
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <h4 className="text-sm font-bold text-gray-700 uppercase tracking-wide mb-3">Timestamps</h4>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-400">Created</span>
            <p className="text-gray-700 font-medium">{new Date(product.created_at).toLocaleString()}</p>
          </div>
          <div>
            <span className="text-gray-400">Updated</span>
            <p className="text-gray-700 font-medium">{new Date(product.updated_at).toLocaleString()}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// IMAGES TAB
// ═══════════════════════════════════════════════════════════

function ImagesTab({ product }: { product: Product }) {
  const { data: images, isLoading } = useProductImages(product.id);
  const uploadMut = useUploadImage(product.id);
  const deleteMut = useDeleteImage(product.id);
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach(file => uploadMut.mutate(file));
    e.target.value = '';
  };

  const sortedImages = Array.isArray(images) ? [...images].sort((a: any, b: any) => a.sort_order - b.sort_order) : [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{sortedImages.length} image(s)</p>
        <label className="flex items-center gap-1.5 px-4 py-2 bg-violet-600 text-white rounded-lg text-xs font-bold hover:bg-violet-700 transition-colors cursor-pointer">
          <Plus size={14} /> Upload
          <input type="file" multiple accept=".jpg,.jpeg,.png,.webp" className="hidden" onChange={handleUpload} />
        </label>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-violet-500" /></div>
      ) : sortedImages.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <ImageIcon size={32} className="mx-auto mb-2 opacity-40" />
          <p className="text-sm">No images uploaded</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {sortedImages.map((img: any, idx: number) => (
            <div key={img.id} className={`relative group rounded-xl overflow-hidden border-2 aspect-square ${idx === 0 ? 'border-violet-300 ring-2 ring-violet-100' : 'border-gray-200'}`}>
              <img
                src={img.image_url || `${API_URL}/product-images/file/${img.id}`}
                alt={`Product image ${idx + 1}`}
                className="w-full h-full object-cover"
                loading="lazy"
              />
              {idx === 0 && (
                <span className="absolute top-1.5 left-1.5 text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-violet-600 text-white uppercase">Primary</span>
              )}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button
                  onClick={() => setDeleteTarget(img.id)}
                  className="p-2 rounded-full bg-red-500 text-white hover:bg-red-600"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete Image"
        message="Are you sure you want to delete this image?"
        confirmText="Delete"
        variant="danger"
        loading={deleteMut.isPending}
        onConfirm={() => { if (deleteTarget) deleteMut.mutate(deleteTarget, { onSuccess: () => setDeleteTarget(null) }); }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// SEO TAB
// ═══════════════════════════════════════════════════════════

function SeoTab({ product }: { product: Product }) {
  const previewTitle = product.meta_title || product.name;
  const previewDesc = product.meta_description || product.description || 'No meta description set';
  const previewUrl = `minmart.com/products/${product.slug || 'product'}`;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h4 className="text-sm font-bold text-gray-700 uppercase tracking-wide mb-3">SEO Title</h4>
          <p className="text-sm text-gray-600">{product.meta_title || <span className="text-gray-300 italic">Not set</span>}</p>
          {product.meta_title && (
            <p className={`text-xs mt-1 ${product.meta_title.length > 60 ? 'text-red-500' : 'text-gray-400'}`}>
              {product.meta_title.length}/60 characters
            </p>
          )}
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h4 className="text-sm font-bold text-gray-700 uppercase tracking-wide mb-3">Keywords</h4>
          <p className="text-sm text-gray-600">{product.keywords || <span className="text-gray-300 italic">Not set</span>}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <h4 className="text-sm font-bold text-gray-700 uppercase tracking-wide mb-3">Meta Description</h4>
        <p className="text-sm text-gray-600">{product.meta_description || <span className="text-gray-300 italic">Not set</span>}</p>
        {product.meta_description && (
          <p className={`text-xs mt-1 ${product.meta_description.length > 160 ? 'text-red-500' : 'text-gray-400'}`}>
            {product.meta_description.length}/160 characters
          </p>
        )}
      </div>

      {/* Google preview */}
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <div className="flex items-center gap-2 mb-4">
          <Search size={14} className="text-blue-500" />
          <h4 className="text-sm font-bold text-gray-700 uppercase tracking-wide">Google Preview</h4>
        </div>
        <div className="max-w-xl space-y-1">
          <p className="text-xs text-gray-500">{previewUrl}</p>
          <h3 className="text-lg font-medium text-[#1a0dab] leading-snug">{previewTitle}</h3>
          <p className="text-sm text-gray-600 line-clamp-2">{previewDesc}</p>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// ANALYTICS TAB (read-only, mock data)
// ═══════════════════════════════════════════════════════════

function AnalyticsTab({ product }: { product: Product }) {
  const stats = [
    { label: 'Total Orders', value: '—', icon: <ShoppingCart size={18} />, color: 'from-violet-500 to-indigo-500' },
    { label: 'Revenue', value: '—', icon: <DollarSign size={18} />, color: 'from-emerald-500 to-teal-500' },
    { label: 'Avg Rating', value: product.average_rating ? `${product.average_rating.toFixed(1)} ★` : '—', icon: <Star size={18} />, color: 'from-amber-500 to-orange-500' },
    { label: 'Total Reviews', value: String(product.total_reviews || 0), icon: <TrendingUp size={18} />, color: 'from-blue-500 to-cyan-500' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-100 p-5">
            <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${s.color} flex items-center justify-center text-white mb-3`}>
              {s.icon}
            </div>
            <p className="text-2xl font-bold text-gray-800">{s.value}</p>
            <p className="text-xs text-gray-400 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-8 text-center">
        <BarChart3 size={40} className="mx-auto mb-3 text-gray-200" />
        <p className="text-sm font-semibold text-gray-500">Analytics Coming Soon</p>
        <p className="text-xs text-gray-400 mt-1">Detailed order and revenue analytics will appear here</p>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// DISPLAY TAB
// ═══════════════════════════════════════════════════════════

function DisplayTab({ product }: { product: Product }) {
  const { data: displayConfig, isLoading } = useProductDisplayConfig(product.id);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
      </div>
    );
  }

  const visibleCount = displayConfig
    ? Object.values(displayConfig.visible_fields || {}).filter(Boolean).length
    : 0;
  const sectionCount = displayConfig?.layout_config?.sections?.length || 0;
  const customFieldCount = displayConfig?.custom_attributes?.length || 0;

  return (
    <div className="space-y-6">
      {/* Quick Status */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Visible Fields', value: visibleCount, color: 'text-violet-600 bg-violet-50' },
          { label: 'Layout Sections', value: sectionCount, color: 'text-blue-600 bg-blue-50' },
          { label: 'Custom Fields', value: customFieldCount, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Product Type', value: displayConfig?.product_type || 'default', color: 'text-orange-600 bg-orange-50' },
        ].map((s) => (
          <div key={s.label} className={`rounded-xl p-4 ${s.color}`}>
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-xs font-semibold mt-1 opacity-75">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Current Config Info */}
      {displayConfig ? (
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h4 className="text-sm font-bold text-gray-800 mb-3">Current Configuration</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Product Name</span>
              <span className="font-medium text-gray-800">{displayConfig.product_name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Product Type</span>
              <span className="font-medium text-gray-800 capitalize">{displayConfig.product_type || 'default'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Visible Fields</span>
              <span className="font-medium text-gray-800">{visibleCount} fields active</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Layout Sections</span>
              <span className="font-medium text-gray-800">{sectionCount} sections</span>
            </div>
            {customFieldCount > 0 && (
              <div className="flex justify-between">
                <span className="text-gray-500">Custom Attributes</span>
                <span className="font-medium text-gray-800">{customFieldCount} attributes</span>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-gray-50 rounded-xl border border-gray-100 p-8 text-center">
          <Settings size={32} className="mx-auto mb-2 text-gray-300" />
          <p className="text-sm text-gray-500">No display configuration found</p>
          <p className="text-xs text-gray-400 mt-1">Open the Display Manager to configure how this product appears on the storefront</p>
        </div>
      )}

      {/* CTA to full Display Manager */}
      <div className="bg-gradient-to-r from-violet-50 to-purple-50 rounded-xl border border-violet-100 p-6 flex items-center justify-between">
        <div>
          <h4 className="text-sm font-bold text-violet-800">Display Manager</h4>
          <p className="text-xs text-violet-600 mt-1">
            Full editor with field toggles, section builder, custom fields, related products, and live preview
          </p>
        </div>
        <Link
          href={`/dashboard/admin/products/${product.id}/display`}
          className="flex items-center gap-2 px-5 py-2.5 bg-violet-600 text-white rounded-xl text-sm font-bold hover:bg-violet-700 transition-colors shadow-sm whitespace-nowrap"
        >
          <Settings size={14} /> Open Display Manager
        </Link>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const productId = Number(params.id);

  const { data: product, isLoading, error } = useProduct(productId);
  const { data: variants = [], isLoading: variantsLoading } = useVariants(productId);
  const deleteMut = useDeleteProduct();

  const [activeTab, setActiveTab] = useState<TabId>('variants');
  const [showDelete, setShowDelete] = useState(false);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="w-10 h-10 animate-spin text-violet-500" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="text-center py-32">
        <AlertCircle size={40} className="mx-auto mb-3 text-red-400" />
        <p className="text-lg font-semibold text-gray-600">Product not found</p>
        <Link href="/dashboard/admin/products" className="text-sm text-violet-600 hover:underline mt-2 inline-block">
          ← Back to Products
        </Link>
      </div>
    );
  }

  const firstVariant = product.variants?.[0];
  const tags = product.tags?.map((t: any) => t.tag || t) || [];
  const primaryImage = product.images?.find((img) => img.sort_order === 0) || product.images?.[0];

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm">
        <Link href="/dashboard/admin/products" className="text-gray-400 hover:text-violet-600 transition-colors">
          Products
        </Link>
        <ChevronRight size={14} className="text-gray-300" />
        <span className="text-gray-700 font-semibold truncate max-w-[200px]">{product.name}</span>
      </div>

      {/* Header Actions */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors"
        >
          <ArrowLeft size={16} /> Back
        </button>
        <div className="flex items-center gap-2">
          <Link
            href={`/dashboard/admin/products/${product.id}/display`}
            className="flex items-center gap-1.5 px-4 py-2 border border-violet-200 text-violet-600 rounded-lg text-sm font-semibold hover:bg-violet-50 transition-colors"
          >
            <Settings size={14} /> Manage Display
          </Link>
          <Link
            href={`/dashboard/admin/products/${product.id}/edit`}
            className="flex items-center gap-1.5 px-4 py-2 bg-violet-600 text-white rounded-lg text-sm font-bold hover:bg-violet-700 transition-colors"
          >
            <Edit size={14} /> Edit
          </Link>
          <button
            onClick={() => setShowDelete(true)}
            className="flex items-center gap-1.5 px-4 py-2 border border-red-200 text-red-600 rounded-lg text-sm font-semibold hover:bg-red-50 transition-colors"
          >
            <Trash2 size={14} /> Delete
          </button>
        </div>
      </div>

      {/* Product Summary */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-start gap-6">
          {/* Image */}
          <div className="w-24 h-24 rounded-xl bg-gray-100 overflow-hidden shrink-0 border border-gray-200">
            {primaryImage ? (
              <img
                src={primaryImage.image_url || `${API_URL}/product-images/file/${primaryImage.id}`}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Package className="text-gray-300" size={32} />
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-xl font-bold text-gray-900">{product.name}</h1>
              <StatusBadge status={product.status} />
              {product.is_featured && <span className="text-lg">⭐</span>}
            </div>

            {product.category && (
              <p className="text-sm text-gray-500 mt-1">{product.category.name}</p>
            )}

            {/* First variant price */}
            {firstVariant && (
              <div className="mt-3">
                <VariantDisplay variant={firstVariant} size="md" />
              </div>
            )}

            {/* Tags */}
            {tags.length > 0 && (
              <div className="mt-3">
                <TagBadgeList tags={tags} size="sm" maxDisplay={5} />
              </div>
            )}

            {/* Rating */}
            {product.average_rating > 0 && (
              <p className="text-sm text-gray-500 mt-2">
                ⭐ {product.average_rating.toFixed(1)} ({product.total_reviews} reviews)
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {/* Tab header */}
        <div className="flex border-b border-gray-100 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-3.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-violet-600 text-violet-700 bg-violet-50/50'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              {tab.icon}
              {tab.label}
              {tab.id === 'variants' && (
                <span className="text-[10px] bg-violet-100 text-violet-600 px-1.5 py-0.5 rounded-full font-bold">
                  {variants.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="p-6">
          {activeTab === 'variants' && <VariantsTab product={product} variants={variants} isLoading={variantsLoading} />}
          {activeTab === 'details' && <DetailsTab product={product} />}
          {activeTab === 'images' && <ImagesTab product={product} />}
          {activeTab === 'seo' && <SeoTab product={product} />}
          {activeTab === 'analytics' && <AnalyticsTab product={product} />}
          {activeTab === 'display' && <DisplayTab product={product} />}
        </div>
      </div>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={showDelete}
        title="Delete Product"
        message={`Are you sure you want to delete "${product.name}"? It will be soft-deleted and can be restored later.`}
        confirmText="Delete"
        variant="danger"
        loading={deleteMut.isPending}
        onConfirm={() => deleteMut.mutate(product.id, { onSuccess: () => router.push('/dashboard/admin/products') })}
        onCancel={() => setShowDelete(false)}
      />
    </div>
  );
}
