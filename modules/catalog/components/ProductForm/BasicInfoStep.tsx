/**
 * BasicInfoStep — Step 1 of product creation wizard
 * Product name, slug, category (tree select), brand (searchable), status, featured, tags,
 * description + collapsible Product Highlights + Bangladesh & Compliance sections
 */
'use client';

import { useState, useEffect } from 'react';
import { Sparkles, Shield } from 'lucide-react';
import { TagSelector } from '@/components/shared/TagSelector';
import { CategoryTreeSelect } from './CategoryTreeSelect';
import { BrandCombobox } from './BrandCombobox';
import { CollapsibleSection } from './CollapsibleSection';
import { generateSlug } from '@/lib/validations/product.schema';

export interface BasicInfoValues {
  name: string;
  slug: string;
  description: string;
  category_id: number | undefined;
  brand_id: number | undefined;
  status: string;
  is_featured: boolean;
  tags: string[];
  // Highlights
  product_type: string;
  model_name: string;
  fragrance: string;
  item_form: string;
  key_features: string;
  packaging_type: string;
  material_type_free: string;
  ingredients: string;
  usage_instruction: string;
  is_hypoallergenic: boolean;
  // Bangladesh & Specs
  bsti_approved: boolean;
  halal_certified: boolean;
  vat_applicable: boolean;
  made_in_bangladesh: boolean;
  country_of_origin: string;
  shelf_life: string;
}

interface BasicInfoStepProps {
  values: BasicInfoValues;
  onChange: (values: BasicInfoValues) => void;
  errors?: Record<string, string>;
}

const ITEM_FORM_OPTIONS = ['Liquid', 'Powder', 'Tablet', 'Cream', 'Gel', 'Spray', 'Bar', 'Other'];
const PACKAGING_OPTIONS = ['Pouch', 'Bottle', 'Box', 'Sachet', 'Tray', 'Can', 'Jar', 'Other'];

// ── Predefined Product Types (matching backend canonical types) ───
const PRODUCT_TYPE_OPTIONS = [
  { value: 'food', label: 'Food' },
  { value: 'beverage', label: 'Beverage' },
  { value: 'electronics', label: 'Electronics' },
  { value: 'cosmetics', label: 'Cosmetics' },
  { value: 'medicine', label: 'Medicine' },
  { value: 'fashion', label: 'Fashion' },
  { value: 'baby', label: 'Baby' },
  { value: 'cleaning', label: 'Cleaning' },
] as const;

const CANONICAL_VALUES = new Set<string>(PRODUCT_TYPE_OPTIONS.map((o) => o.value));

/** Normalize a free-text product type to slug format */
function normalizeCustomType(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s_-]/g, '')
    .replace(/[\s-]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 100);
}

// ── Toggle Switch Helper ──────────────────────────────────

function ToggleSwitch({ checked, onToggle, label, desc }: { checked: boolean; onToggle: () => void; label: string; desc?: string }) {
  return (
    <button type="button" onClick={onToggle} className="flex items-center gap-3 group">
      <div className={`w-10 h-6 rounded-full p-0.5 transition-colors duration-200 ${checked ? 'bg-violet-500' : 'bg-gray-200'}`}>
        <div className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${checked ? 'translate-x-4' : 'translate-x-0'}`} />
      </div>
      <div className="text-left">
        <span className={`text-sm font-medium ${checked ? 'text-gray-900' : 'text-gray-500'}`}>{label}</span>
        {desc && <p className="text-xs text-gray-400">{desc}</p>}
      </div>
    </button>
  );
}

// ── Main Component ────────────────────────────────────────

export function BasicInfoStep({ values, onChange, errors = {} }: BasicInfoStepProps) {
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [isCustomProductType, setIsCustomProductType] = useState(
    () => !!values.product_type && !CANONICAL_VALUES.has(values.product_type),
  );

  const update = (key: keyof BasicInfoValues, value: unknown) => {
    onChange({ ...values, [key]: value });
  };

  // Auto-generate slug from name
  useEffect(() => {
    if (!slugManuallyEdited && values.name) {
      update('slug', generateSlug(values.name));
    }
  }, [values.name, slugManuallyEdited]);

  const inputBase = 'w-full px-4 py-3 border rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 transition-all placeholder:text-gray-300';
  const inputOk = `${inputBase} border-gray-200 focus:border-violet-400 focus:ring-violet-100`;
  const inputErr = `${inputBase} border-red-300 focus:border-red-400 focus:ring-red-100 bg-red-50/30`;

  return (
    <div className="space-y-6">
      {/* Basic Info */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide">Basic Information</h3>
          <p className="text-xs text-gray-400 mt-0.5">Product identity details</p>
        </div>
        <div className="p-6 space-y-5">
          {/* Name */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Product Name <span className="text-red-500">*</span>
            </label>
            <input
              value={values.name}
              onChange={(e) => update('name', e.target.value)}
              placeholder="e.g., Fresh Organic Milk"
              className={errors.name ? inputErr : inputOk}
            />
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
          </div>

          {/* Slug */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">URL Slug</label>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-400 shrink-0">/products/</span>
              <input
                value={values.slug}
                onChange={(e) => {
                  setSlugManuallyEdited(true);
                  update('slug', e.target.value);
                }}
                placeholder="auto-generated"
                className={`${inputOk} flex-1`}
              />
            </div>
            {values.slug && (
              <p className="text-xs text-gray-400 mt-1">
                Preview: <span className="text-violet-600 font-medium">/products/{values.slug}</span>
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Description</label>
            <textarea
              value={values.description}
              onChange={(e) => update('description', e.target.value)}
              rows={3}
              placeholder="Brief product description..."
              className={`${inputOk} resize-none`}
            />
          </div>

          {/* Category + Status row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Category <span className="text-red-500">*</span>
              </label>
              <CategoryTreeSelect
                value={values.category_id}
                onChange={(id) => update('category_id', id)}
                error={errors.category_id}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Status</label>
              <select
                value={values.status}
                onChange={(e) => update('status', e.target.value)}
                className={inputOk}
              >
                <option value="DRAFT">Draft</option>
                <option value="ACTIVE">Active</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>
          </div>

          {/* Brand selector (searchable combobox with inline create) */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Brand</label>
            <BrandCombobox
              value={values.brand_id}
              onChange={(id) => update('brand_id', id)}
            />
            <p className="text-xs text-gray-400 mt-1">Optional — select or create a brand</p>
          </div>

          {/* Product Type — dropdown with predefined types + custom option */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Product Type</label>
            <select
              value={
                isCustomProductType
                  ? '__custom__'
                  : values.product_type || ''
              }
              onChange={(e) => {
                const val = e.target.value;
                if (val === '__custom__') {
                  setIsCustomProductType(true);
                  update('product_type', '');
                } else {
                  setIsCustomProductType(false);
                  update('product_type', val);
                }
              }}
              className={inputOk}
            >
              <option value="">None (will use default template)</option>
              {PRODUCT_TYPE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
              <option value="__custom__">Custom…</option>
            </select>

            {/* Custom type text input — shown only when "Custom…" is selected */}
            {isCustomProductType && (
              <div className="mt-2">
                <input
                  value={values.product_type}
                  onChange={(e) => update('product_type', e.target.value)}
                  placeholder="e.g., Pet Supplies, Home & Garden"
                  className={inputOk}
                  autoFocus
                />
                {values.product_type && (
                  <p className="text-xs text-gray-400 mt-1">
                    Will be saved as: <span className="font-mono text-violet-600">{normalizeCustomType(values.product_type) || '—'}</span>
                  </p>
                )}
              </div>
            )}

            <p className="text-xs text-gray-400 mt-1">Optional — determines which display template is used</p>
          </div>

          {/* Featured toggle */}
          <div>
            <button
              type="button"
              onClick={() => update('is_featured', !values.is_featured)}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-all ${
                values.is_featured
                  ? 'bg-amber-50 text-amber-700 border-2 border-amber-200 shadow-sm'
                  : 'bg-gray-50 text-gray-500 border-2 border-gray-100'
              }`}
            >
              <span className="text-lg">{values.is_featured ? '⭐' : '☆'}</span>
              {values.is_featured ? 'Featured Product' : 'Not Featured'}
            </button>
          </div>
        </div>
      </div>

      {/* Tags — NOTE: no overflow-hidden on the card so the dropdown can escape */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-teal-50 to-white rounded-t-2xl">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide">Product Tags</h3>
          <p className="text-xs text-gray-400 mt-0.5">Categorize with tags for filtering &amp; collections</p>
        </div>
        <div className="p-6">
          <TagSelector value={values.tags} onChange={(tags) => update('tags', tags)} />
        </div>
      </div>

      {/* Product Highlights (collapsible) */}
      <CollapsibleSection
        title="Product Highlights"
        subtitle="Additional product details"
        icon={<Sparkles size={16} className="text-amber-500" />}
        gradientFrom="from-amber-50"
      >
        {/* Row 1: Model Name (Product Type moved to Basic Info section) */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Model Name</label>
          <input
            value={values.model_name}
            onChange={(e) => update('model_name', e.target.value)}
            placeholder="e.g., Matic Top Load, Premium Series"
            className={inputOk}
          />
        </div>

        {/* Row 2: Fragrance + Item Form */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Fragrance</label>
            <input
              value={values.fragrance}
              onChange={(e) => update('fragrance', e.target.value)}
              placeholder="e.g., Fresh, Lavender, Unscented"
              className={inputOk}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Item Form</label>
            <select
              value={values.item_form}
              onChange={(e) => update('item_form', e.target.value)}
              className={inputOk}
            >
              <option value="">Select form</option>
              {ITEM_FORM_OPTIONS.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Row 3: Key Features */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Key Features</label>
          <textarea
            value={values.key_features}
            onChange={(e) => update('key_features', e.target.value)}
            rows={3}
            placeholder="e.g., Superior cleaning power, brightens clothes"
            className={`${inputOk} resize-none`}
          />
        </div>

        {/* Row 4: Packaging Type + Material Type Free */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Packaging Type</label>
            <select
              value={values.packaging_type}
              onChange={(e) => update('packaging_type', e.target.value)}
              className={inputOk}
            >
              <option value="">Select packaging</option>
              {PACKAGING_OPTIONS.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Material Type Free</label>
            <input
              value={values.material_type_free}
              onChange={(e) => update('material_type_free', e.target.value)}
              placeholder="e.g., Bleach-free, Paraben-free"
              className={inputOk}
            />
          </div>
        </div>

        {/* Row 5: Ingredients */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Ingredients</label>
          <textarea
            value={values.ingredients}
            onChange={(e) => update('ingredients', e.target.value)}
            rows={3}
            placeholder="List main ingredients..."
            className={`${inputOk} resize-none`}
          />
        </div>

        {/* Row 6: Usage Instructions */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Usage Instructions</label>
          <textarea
            value={values.usage_instruction}
            onChange={(e) => update('usage_instruction', e.target.value)}
            rows={3}
            placeholder="How to use this product..."
            className={`${inputOk} resize-none`}
          />
        </div>

        {/* Row 7: Hypoallergenic toggle */}
        <ToggleSwitch
          checked={values.is_hypoallergenic}
          onToggle={() => update('is_hypoallergenic', !values.is_hypoallergenic)}
          label="Hypoallergenic"
          desc="Safe for sensitive skin"
        />
      </CollapsibleSection>

      {/* Bangladesh & Compliance (collapsible) */}
      <CollapsibleSection
        title="Bangladesh & Compliance Info"
        subtitle="Required for regulated products"
        icon={<Shield size={16} className="text-emerald-500" />}
        gradientFrom="from-emerald-50"
      >
        {/* Row 1: 4 toggles */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <ToggleSwitch
            checked={values.bsti_approved}
            onToggle={() => update('bsti_approved', !values.bsti_approved)}
            label="BSTI Approved"
          />
          <ToggleSwitch
            checked={values.halal_certified}
            onToggle={() => update('halal_certified', !values.halal_certified)}
            label="Halal Certified"
          />
          <ToggleSwitch
            checked={values.vat_applicable}
            onToggle={() => update('vat_applicable', !values.vat_applicable)}
            label="VAT Applicable"
          />
          <ToggleSwitch
            checked={values.made_in_bangladesh}
            onToggle={() => update('made_in_bangladesh', !values.made_in_bangladesh)}
            label="Made in Bangladesh"
          />
        </div>

        {/* Row 2: Country of Origin + Shelf Life */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Country of Origin</label>
            <input
              value={values.country_of_origin}
              onChange={(e) => update('country_of_origin', e.target.value)}
              placeholder="Country of origin"
              className={inputOk}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Shelf Life</label>
            <input
              value={values.shelf_life}
              onChange={(e) => update('shelf_life', e.target.value)}
              placeholder="e.g., 24 months, 6 months"
              className={inputOk}
            />
          </div>
        </div>
      </CollapsibleSection>
    </div>
  );
}
