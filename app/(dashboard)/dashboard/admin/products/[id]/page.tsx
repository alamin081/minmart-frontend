/**
 * Product Detail Page — Master view with Variants, Images, Details, SEO tabs
 * Product = metadata only | Variants = sellable units | Images = product-level
 *
 * Phase 2: Default variant info with unit display in summary card
 */
'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useProduct } from '@/modules/catalog/hooks';
import { VariantTable, ProductImageManager } from '@/modules/catalog/components';
import { useProductImages } from '@/modules/catalog/hooks/useProductImages';
import { productImageApi } from '@/modules/catalog/api/productImage.api';
import { getDefaultVariant, formatVariantUnit, getCompareDiscount } from '@/types/product.types';
import { VariantDisplay } from '@/components/shared/VariantDisplay';
import {
  ArrowLeft, Edit, Package, Tag, FolderTree, ImageIcon,
  Star, Clock, Loader2, AlertCircle,
} from 'lucide-react';

type Tab = 'variants' | 'images' | 'details' | 'seo';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const productId = Number(id);
  const { data: product, isLoading, error } = useProduct(productId || null);
  const { data: images } = useProductImages(productId || null);
  const [activeTab, setActiveTab] = useState<Tab>('variants');

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="flex items-center gap-3 text-gray-400">
          <Loader2 className="animate-spin" size={24} />
          <span>Loading product...</span>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <AlertCircle className="text-red-400 mb-3" size={32} />
        <h2 className="text-lg font-bold text-gray-800">Product not found</h2>
        <p className="text-sm text-gray-400 mt-1">The product may have been deleted.</p>
        <button onClick={() => router.back()} className="mt-4 text-sm text-emerald-600 hover:underline">← Go back</button>
      </div>
    );
  }

  const imgList = (images || []) as any[];
  const primaryImage = imgList.find((i: any) => i.sort_order === 0) || imgList[0];
  const defaultVariant = getDefaultVariant(product);

  const tabs: { key: Tab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { key: 'variants', label: 'Variants', icon: <Tag size={15} />, badge: product.variants?.length },
    { key: 'images', label: 'Images', icon: <ImageIcon size={15} />, badge: imgList.length },
    { key: 'details', label: 'Details', icon: <Package size={15} /> },
    { key: 'seo', label: 'SEO', icon: <Star size={15} /> },
  ];

  const fmtDate = (d?: string) => d ? new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '—';

  return (
    <div className="space-y-6">
      {/* Breadcrumb + Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => router.push('/dashboard/admin/products')}
            className="p-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 transition-colors">
            <ArrowLeft size={18} className="text-gray-500" />
          </button>
          <div>
            <nav className="flex items-center gap-1 text-xs text-gray-400 mb-0.5">
              <Link href="/dashboard/admin/products" className="hover:text-emerald-600">Products</Link>
              <span>/</span>
              <span className="text-gray-600 font-medium">{product.name}</span>
            </nav>
            <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              {product.name}
              {product.is_featured && <span className="text-base">⭐</span>}
            </h1>
          </div>
        </div>
        <Link href={`/dashboard/admin/products/${product.id}/edit`}
          className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors">
          <Edit size={15} /> Edit Product
        </Link>
      </div>

      {/* Product Summary Card with Image */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex gap-6">
          {/* Primary Image Thumbnail */}
          <div className="w-24 h-24 rounded-xl bg-gray-100 overflow-hidden shrink-0 border border-gray-200">
            {primaryImage ? (
              <img
                src={productImageApi.getImageUrl(primaryImage.id)}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <ImageIcon className="text-gray-300" size={28} />
              </div>
            )}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 flex-1">
            <div>
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1">Category</p>
              <p className="text-sm font-semibold text-gray-800 flex items-center gap-1.5">
                <FolderTree size={14} className="text-emerald-500" />
                {product.category?.name || <span className="text-gray-300 italic">None</span>}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1">Status</p>
              <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${product.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                {product.status}
              </span>
            </div>
            <div>
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1">Variants</p>
              <p className="text-sm font-bold text-violet-600 flex items-center gap-1.5">
                <Tag size={14} /> {product.variants?.length || 0}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1">Created</p>
              <p className="text-sm text-gray-600 flex items-center gap-1.5">
                <Clock size={14} className="text-gray-400" /> {fmtDate(product.created_at)}
              </p>
            </div>
          </div>
        </div>

        {/* Default Variant Info */}
        {defaultVariant && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-400 font-medium uppercase tracking-wide">Default Variant:</span>
              <VariantDisplay variant={defaultVariant} size="md" />
            </div>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex gap-1">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-all ${
                activeTab === t.key
                  ? 'border-violet-600 text-violet-700 bg-violet-50/50'
                  : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-50'
              } rounded-t-lg`}
            >
              {t.icon} {t.label}
              {t.badge !== undefined && (
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${activeTab === t.key ? 'bg-violet-200 text-violet-700' : 'bg-gray-100 text-gray-500'}`}>
                  {t.badge}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'variants' && <VariantTable productId={product.id} />}

      {activeTab === 'images' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide mb-4 flex items-center gap-2">
            <ImageIcon size={16} className="text-violet-500" /> Product Images
          </h3>
          <ProductImageManager productId={product.id} />
        </div>
      )}

      {activeTab === 'details' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide">Product Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-xs text-gray-400 mb-1">Name</p>
              <p className="text-sm font-semibold text-gray-800">{product.name}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 mb-1">Brand</p>
              <p className="text-sm text-gray-600">{product.brand?.name || '—'}</p>
            </div>
            <div className="md:col-span-2">
              <p className="text-xs text-gray-400 mb-1">Description</p>
              <p className="text-sm text-gray-600 leading-relaxed">{product.description || 'No description'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 mb-1">Featured</p>
              <p className="text-sm">{product.is_featured ? '⭐ Yes' : 'No'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 mb-1">Rating</p>
              <p className="text-sm text-gray-600">
                {product.average_rating > 0 ? `${product.average_rating} ★ (${product.total_reviews} reviews)` : 'No reviews yet'}
              </p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'seo' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide">SEO Information</h3>
          <div className="space-y-4">
            <div>
              <p className="text-xs text-gray-400 mb-1">Meta Title</p>
              <p className="text-sm text-gray-700">{product.meta_title || '—'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 mb-1">Meta Description</p>
              <p className="text-sm text-gray-600 leading-relaxed">{product.meta_description || '—'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 mb-1">Keywords</p>
              <p className="text-sm text-gray-600">{product.keywords || '—'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 mb-1">Slug</p>
              <code className="text-xs bg-gray-50 px-2 py-1 rounded-lg font-mono text-gray-500">/{product.slug || '—'}</code>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
