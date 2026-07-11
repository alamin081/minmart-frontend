/**
 * BannerFormModal — Create/Edit promo banner with live preview.
 * Two-column layout: form (left) + live preview (right).
 */
'use client';

import { useState, useRef, useEffect } from 'react';
import { useCreateBanner, useUpdateBanner } from '@/hooks/use-promo-banners';
import { useCategories, useProducts } from '@/modules/catalog/hooks';
import { useCollections } from '@/hooks/use-collections';
import type {
  PromoBanner,
  PromoBannerFormData,
  PlacementZone,
  BannerTargetType,
} from '@/types/promo-banner.types';
import {
  PLACEMENT_ZONE_LABELS,
  TARGET_TYPE_LABELS,
  PLACEMENT_ZONES,
  TARGET_TYPES,
} from '@/types/promo-banner.types';
import { env } from '@/config/env';
import {
  X, Upload, Trash2, Image as ImageIcon, ExternalLink,
  Monitor, Tablet, Smartphone,
} from 'lucide-react';

interface Props {
  banner: PromoBanner | null;
  onClose: () => void;
}

export function BannerFormModal({ banner, onClose }: Props) {
  const isEdit = !!banner;
  const createMutation = useCreateBanner();
  const updateMutation = useUpdateBanner();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ─── Form State ───────────────────────────────────────────
  const [form, setForm] = useState<PromoBannerFormData>({
    heading: banner?.heading || '',
    sub_heading: banner?.sub_heading || '',
    alt_text: banner?.alt_text || '',
    cta_text: banner?.cta_text || '',
    cta_color: banner?.cta_color || '#3B82F6',
    target_type: banner?.target_type || 'none',
    collection_id: banner?.collection_id || undefined,
    category_id: banner?.category_id || undefined,
    product_id: banner?.product_id || undefined,
    target_url: banner?.target_url || '',
    placement_zone: banner?.placement_zone || 'HERO_TOP',
    sort_order: banner?.sort_order || 0,
    is_active: banner?.is_active ?? true,
    start_at: banner?.start_at ? new Date(banner.start_at).toISOString().slice(0, 16) : '',
    end_at: banner?.end_at ? new Date(banner.end_at).toISOString().slice(0, 16) : '',
  });

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(() => {
    if (banner?.image_url) {
      if (banner.image_url.startsWith('http')) return banner.image_url;
      return `${env.API_BASE_URL.replace('/api/v1', '')}${banner.image_url}`;
    }
    return null;
  });
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  // Search & name resolution states
  const [productSearch, setProductSearch] = useState('');
  const [selectedProductName, setSelectedProductName] = useState(banner?.product?.name || '');

  // Query Catalog elements
  const { data: categoriesData, isLoading: isCategoriesLoading } = useCategories();
  const { data: collectionsData, isLoading: isCollectionsLoading } = useCollections();
  const { data: productsData, isLoading: isProductsLoading } = useProducts({
    search: productSearch ? productSearch : undefined,
    limit: 15,
  });

  const categoriesList = categoriesData || [];
  const collectionsList = collectionsData || [];

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  // ─── Handlers ─────────────────────────────────────────────
  const updateField = <K extends keyof PromoBannerFormData>(key: K, value: PromoBannerFormData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleTargetTypeChange = (type: BannerTargetType) => {
    setForm((prev) => ({
      ...prev,
      target_type: type,
      collection_id: undefined,
      category_id: undefined,
      product_id: undefined,
      target_url: '',
    }));
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      alert('Invalid format. Only JPG, PNG, WebP allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('File too large. Maximum 5MB.');
      return;
    }

    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setImagePreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const formData = new FormData();

    // Append text fields (send empty strings to clear database fields)
    if (form.heading !== undefined) formData.append('heading', form.heading);
    if (form.sub_heading !== undefined) formData.append('sub_heading', form.sub_heading);
    if (form.alt_text !== undefined) formData.append('alt_text', form.alt_text);
    formData.append('cta_text', form.cta_text || '');
    formData.append('cta_color', form.cta_color || '');
    formData.append('target_type', form.target_type);
    formData.append('placement_zone', form.placement_zone);
    formData.append('sort_order', String(form.sort_order || 0));
    formData.append('is_active', String(form.is_active));

    // Target fields
    if (form.target_type === 'collection' && form.collection_id) {
      formData.append('collection_id', String(form.collection_id));
    }
    if (form.target_type === 'category' && form.category_id) {
      formData.append('category_id', String(form.category_id));
    }
    if (form.target_type === 'product' && form.product_id) {
      formData.append('product_id', String(form.product_id));
    }
    if (form.target_type === 'external_url' && form.target_url) {
      formData.append('target_url', form.target_url);
    }

    // Schedule
    if (form.start_at) formData.append('start_at', new Date(form.start_at).toISOString());
    if (form.end_at) formData.append('end_at', new Date(form.end_at).toISOString());

    // Image
    if (imageFile) formData.append('image', imageFile);

    if (isEdit && banner) {
      updateMutation.mutate(
        { id: banner.id, formData },
        { onSuccess: () => onClose() },
      );
    } else {
      createMutation.mutate(formData, { onSuccess: () => onClose() });
    }
  };

  // ─── Preview Width ────────────────────────────────────────
  const previewWidth = previewDevice === 'desktop' ? 'w-full' : previewDevice === 'tablet' ? 'max-w-[480px]' : 'max-w-[320px]';

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 backdrop-blur-sm p-4 pt-12">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-bold text-gray-900">
            {isEdit ? 'Edit Banner' : 'Create Banner'}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-gray-200">
            {/* ─── Left Panel: Form ─── */}
            <div className="p-6 space-y-5 overflow-y-auto max-h-[70vh]">
              {/* Image Upload */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Banner Image</label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  onChange={handleImageSelect}
                  className="hidden"
                />
                {imagePreview ? (
                  <div className="relative group">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-40 object-cover rounded-xl border border-gray-200"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl flex items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="p-2 bg-white rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
                        title="Replace image"
                      >
                        <Upload size={18} />
                      </button>
                      <button
                        type="button"
                        onClick={removeImage}
                        className="p-2 bg-white rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                        title="Remove image"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full h-40 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center gap-2 text-gray-500 hover:border-blue-400 hover:text-blue-600 transition-colors"
                  >
                    <Upload size={24} />
                    <span className="text-sm font-medium">Click to upload image</span>
                    <span className="text-xs text-gray-400">JPG, PNG, WebP • Max 5MB</span>
                  </button>
                )}
              </div>

              {/* Heading */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Heading</label>
                <input
                  type="text"
                  value={form.heading}
                  onChange={(e) => updateField('heading', e.target.value)}
                  placeholder="e.g., Summer Sale — Up to 50% Off"
                  maxLength={255}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>

              {/* Sub-heading */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Sub-heading</label>
                <input
                  type="text"
                  value={form.sub_heading}
                  onChange={(e) => updateField('sub_heading', e.target.value)}
                  placeholder="e.g., Fresh fruits and vegetables at best prices"
                  maxLength={500}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>

              {/* Alt Text */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Alt Text (Accessibility)</label>
                <input
                  type="text"
                  value={form.alt_text}
                  onChange={(e) => updateField('alt_text', e.target.value)}
                  placeholder="Describe the banner image"
                  maxLength={255}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>

              {/* CTA */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">CTA Text</label>
                  <input
                    type="text"
                    value={form.cta_text}
                    onChange={(e) => updateField('cta_text', e.target.value)}
                    placeholder="e.g., Shop Now"
                    maxLength={100}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">CTA Color</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={form.cta_color || '#3B82F6'}
                      onChange={(e) => updateField('cta_color', e.target.value)}
                      className="w-10 h-10 rounded-lg border border-gray-300 cursor-pointer p-0.5"
                    />
                    <input
                      type="text"
                      value={form.cta_color}
                      onChange={(e) => updateField('cta_color', e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                      placeholder="#3B82F6"
                    />
                  </div>
                  
                  {/* Preset Colors Grid */}
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {[
                      { hex: '#3B82F6', label: 'Blue' },
                      { hex: '#10B981', label: 'Green' },
                      { hex: '#EF4444', label: 'Red' },
                      { hex: '#F59E0B', label: 'Orange' },
                      { hex: '#8B5CF6', label: 'Purple' },
                      { hex: '#6366F1', label: 'Indigo' },
                      { hex: '#1F2937', label: 'Dark' },
                      { hex: '#FFFFFF', label: 'White' },
                    ].map((color) => (
                      <button
                        key={color.hex}
                        type="button"
                        onClick={() => updateField('cta_color', color.hex)}
                        className={`w-6 h-6 rounded-full border border-black/15 shadow-sm transition-all hover:scale-110 active:scale-95 ${
                          form.cta_color === color.hex ? 'ring-2 ring-blue-500 ring-offset-1 scale-105' : ''
                        }`}
                        style={{ backgroundColor: color.hex }}
                        title={color.label}
                        aria-label={`Select preset color ${color.label}`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Target Type */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Target Type</label>
                <select
                  value={form.target_type}
                  onChange={(e) => handleTargetTypeChange(e.target.value as BannerTargetType)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  {TARGET_TYPES.map((t) => (
                    <option key={t} value={t}>{TARGET_TYPE_LABELS[t]}</option>
                  ))}
                </select>
              </div>

              {/* Conditional Target Fields */}
              {form.target_type === 'collection' && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Collection</label>
                  {isCollectionsLoading ? (
                    <div className="text-xs text-gray-400 animate-pulse">Loading collections...</div>
                  ) : (
                    <select
                      value={form.collection_id || ''}
                      onChange={(e) => {
                        const val = e.target.value ? Number(e.target.value) : undefined;
                        updateField('collection_id', val);
                        const match = collectionsList.find((c: any) => c.id === val);
                        if (match) updateField('heading', match.name); // Optional autofill help
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                    >
                      <option value="">Select Collection</option>
                      {collectionsList.map((col: any) => (
                        <option key={col.id} value={col.id}>
                          {col.name} (ID: {col.id})
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              )}
              {form.target_type === 'category' && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Category</label>
                  {isCategoriesLoading ? (
                    <div className="text-xs text-gray-400 animate-pulse">Loading categories...</div>
                  ) : (
                    <select
                      value={form.category_id || ''}
                      onChange={(e) => {
                        const val = e.target.value ? Number(e.target.value) : undefined;
                        updateField('category_id', val);
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                    >
                      <option value="">Select Category</option>
                      {categoriesList.map((cat: any) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name} (ID: {cat.id})
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              )}
              {form.target_type === 'product' && (
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Product</label>
                  {form.product_id ? (
                    <div className="flex items-center justify-between p-3.5 bg-blue-50/70 border border-blue-100 rounded-xl">
                      <div className="text-xs font-semibold text-blue-800">
                        Selected: <span className="font-bold text-sm block sm:inline">{selectedProductName}</span> (ID: {form.product_id})
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          updateField('product_id', undefined);
                          setSelectedProductName('');
                          setProductSearch('');
                        }}
                        className="text-xs font-bold text-red-600 hover:text-red-800 hover:bg-red-50 px-2.5 py-1.5 rounded-lg transition-colors border border-red-200 bg-white"
                      >
                        Change Product
                      </button>
                    </div>
                  ) : (
                    <div className="relative">
                      <input
                        type="text"
                        value={productSearch}
                        onChange={(e) => setProductSearch(e.target.value)}
                        placeholder="Search product by name..."
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                      />
                      {isProductsLoading && (
                        <div className="absolute right-3 top-2.5 text-[10px] text-gray-400 animate-pulse">Searching...</div>
                      )}
                      {productSearch.trim().length > 0 && productsData?.data && (
                        <div className="absolute z-15 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-52 overflow-y-auto z-50">
                          {productsData.data.length === 0 ? (
                            <div className="p-3 text-xs text-gray-400 text-center">No products found</div>
                          ) : (
                            productsData.data.map((prod: any) => (
                              <button
                                key={prod.id}
                                type="button"
                                onClick={() => {
                                  updateField('product_id', prod.id);
                                  setSelectedProductName(prod.name);
                                  setProductSearch('');
                                }}
                                className="w-full text-left px-4 py-2 hover:bg-gray-50 text-xs text-gray-700 flex justify-between items-center border-b border-gray-100 last:border-0"
                              >
                                <span className="font-medium truncate max-w-[80%]">{prod.name}</span>
                                <span className="font-mono text-gray-400 text-[10px]">ID: {prod.id}</span>
                              </button>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
              {form.target_type === 'external_url' && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">External URL</label>
                  <input
                    type="url"
                    value={form.target_url || ''}
                    onChange={(e) => updateField('target_url', e.target.value)}
                    placeholder="https://example.com/promo"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>
              )}

              {/* Placement & Sort */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Placement Zone</label>
                  <select
                    value={form.placement_zone}
                    onChange={(e) => updateField('placement_zone', e.target.value as PlacementZone)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    {PLACEMENT_ZONES.map((z) => (
                      <option key={z} value={z}>{PLACEMENT_ZONE_LABELS[z]}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Sort Order</label>
                  <input
                    type="number"
                    value={form.sort_order || 0}
                    onChange={(e) => updateField('sort_order', Number(e.target.value))}
                    min={0}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

              {/* Schedule */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Start At</label>
                  <input
                    type="datetime-local"
                    value={form.start_at || ''}
                    onChange={(e) => updateField('start_at', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">End At</label>
                  <input
                    type="datetime-local"
                    value={form.end_at || ''}
                    onChange={(e) => updateField('end_at', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

              {/* Active Toggle */}
              <div className="flex items-center justify-between py-2">
                <label className="text-sm font-semibold text-gray-700">Active</label>
                <button
                  type="button"
                  onClick={() => updateField('is_active', !form.is_active)}
                  className={`relative w-11 h-6 rounded-full transition-colors ${
                    form.is_active ? 'bg-blue-600' : 'bg-gray-300'
                  }`}
                  role="switch"
                  aria-checked={form.is_active}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                      form.is_active ? 'translate-x-5' : ''
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* ─── Right Panel: Live Preview ─── */}
            <div className="p-6 bg-gray-50">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-gray-700">Live Preview</h3>
                <div className="flex items-center gap-1 bg-white rounded-lg p-0.5 border border-gray-200">
                  {[
                    { key: 'desktop', icon: Monitor, label: 'Desktop' },
                    { key: 'tablet', icon: Tablet, label: 'Tablet' },
                    { key: 'mobile', icon: Smartphone, label: 'Mobile' },
                  ].map(({ key, icon: Icon, label }) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setPreviewDevice(key as typeof previewDevice)}
                      className={`p-1.5 rounded-md transition-colors ${
                        previewDevice === key ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-gray-600'
                      }`}
                      title={label}
                    >
                      <Icon size={16} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Preview Card */}
              <div className={`${previewWidth} mx-auto transition-all duration-300`}>
                <div className="relative rounded-2xl overflow-hidden shadow-lg bg-gradient-to-br from-gray-800 to-gray-900 aspect-[16/6]">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt={form.alt_text || 'Preview'}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <ImageIcon size={48} className="text-gray-600" />
                    </div>
                  )}

                  {/* Overlay Content */}
                  <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent flex flex-col justify-center p-6">
                    {form.heading && (
                      <h3 className={`font-bold text-white mb-1 ${
                        previewDevice === 'mobile' ? 'text-lg' : 'text-2xl'
                      }`}>
                        {form.heading}
                      </h3>
                    )}
                    {form.sub_heading && (
                      <p className={`text-white/80 mb-3 ${
                        previewDevice === 'mobile' ? 'text-xs' : 'text-sm'
                      }`}>
                        {form.sub_heading}
                      </p>
                    )}
                    {form.cta_text && (
                      <div>
                        <span
                          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-white font-medium shadow-lg ${
                            previewDevice === 'mobile' ? 'text-xs px-3 py-1.5' : 'text-sm'
                          }`}
                          style={{ backgroundColor: form.cta_color || '#3B82F6' }}
                        >
                          {form.cta_text}
                          {form.target_type !== 'none' && <ExternalLink size={14} />}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Preview Meta */}
                <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-purple-100 text-purple-700 font-medium">
                    {PLACEMENT_ZONE_LABELS[form.placement_zone]}
                  </span>
                  <span>•</span>
                  <span>{TARGET_TYPE_LABELS[form.target_type]}</span>
                  {form.start_at && (
                    <>
                      <span>•</span>
                      <span>Starts: {new Date(form.start_at).toLocaleDateString()}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <span className="inline-flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  {isEdit ? 'Updating...' : 'Creating...'}
                </span>
              ) : (
                isEdit ? 'Update Banner' : 'Create Banner'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
