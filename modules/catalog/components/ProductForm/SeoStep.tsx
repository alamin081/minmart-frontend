/**
 * SeoStep — Step 4 of product creation wizard (optional)
 * SEO title, meta description, keywords, Google preview
 * + Manufacturer Information + Seller & Legal Information
 */
'use client';

import { Globe, Factory, Scale } from 'lucide-react';
import { CollapsibleSection } from './CollapsibleSection';

export interface SeoValues {
  meta_title: string;
  meta_description: string;
  keywords: string;
  // Manufacturer
  manufacturer_name: string;
  manufacturer_address: string;
  // Seller & Legal
  seller_name: string;
  seller_address: string;
  seller_license_no: string;
  customer_care_details: string;
  disclaimer: string;
}

interface SeoStepProps {
  values: SeoValues;
  productName: string;
  slug: string;
  onChange: (values: SeoValues) => void;
}

export function SeoStep({ values, productName, slug, onChange }: SeoStepProps) {
  const update = (key: keyof SeoValues, value: string) => {
    onChange({ ...values, [key]: value });
  };

  const previewTitle = values.meta_title || productName || 'Product Title';
  const previewDescription = values.meta_description || 'Add a meta description to improve search visibility...';
  const previewUrl = `minmart.com/products/${slug || 'product-slug'}`;

  const inputBase = 'w-full px-4 py-3 border rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 transition-all placeholder:text-gray-300';
  const inputOk = `${inputBase} border-gray-200 focus:border-violet-400 focus:ring-violet-100`;

  return (
    <div className="space-y-6">
      {/* SEO Fields */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide">SEO &amp; Metadata</h3>
          <p className="text-xs text-gray-400 mt-0.5">Optimize for search engines (optional)</p>
        </div>
        <div className="p-6 space-y-5">
          {/* SEO Title */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              SEO Title
            </label>
            <input
              value={values.meta_title}
              onChange={(e) => update('meta_title', e.target.value)}
              maxLength={60}
              placeholder={productName || 'Enter SEO title...'}
              className={inputOk}
            />
            <div className="flex items-center justify-between mt-1.5">
              <p className="text-xs text-gray-400">Recommended: 50-60 characters</p>
              <span className={`text-xs font-medium tabular-nums ${
                values.meta_title.length > 60 ? 'text-red-500' : values.meta_title.length > 50 ? 'text-amber-500' : 'text-gray-400'
              }`}>
                {values.meta_title.length}/60
              </span>
            </div>
          </div>

          {/* Meta Description */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Meta Description
            </label>
            <textarea
              value={values.meta_description}
              onChange={(e) => update('meta_description', e.target.value)}
              maxLength={160}
              rows={3}
              placeholder="Write a compelling description for search results..."
              className={`${inputOk} resize-none`}
            />
            <div className="flex items-center justify-between mt-1.5">
              <p className="text-xs text-gray-400">Recommended: 120-160 characters</p>
              <span className={`text-xs font-medium tabular-nums ${
                values.meta_description.length > 160 ? 'text-red-500' : values.meta_description.length > 120 ? 'text-amber-500' : 'text-gray-400'
              }`}>
                {values.meta_description.length}/160
              </span>
            </div>
          </div>

          {/* Keywords */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Keywords
            </label>
            <input
              value={values.keywords}
              onChange={(e) => update('keywords', e.target.value)}
              placeholder="milk, dairy, fresh, organic (comma separated)"
              className={inputOk}
            />
            <p className="text-xs text-gray-400 mt-1.5">Separate keywords with commas</p>
          </div>
        </div>
      </div>

      {/* Google Search Preview */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-white flex items-center gap-2">
          <Globe size={16} className="text-blue-500" />
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide">
            Google Search Preview
          </h3>
        </div>
        <div className="p-6">
          <div className="max-w-xl">
            {/* Google-style preview */}
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <div className="w-5 h-5 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
                  <span className="text-white text-[8px] font-bold">M</span>
                </div>
                <span>{previewUrl}</span>
              </div>
              <h3 className="text-lg font-medium text-[#1a0dab] hover:underline cursor-pointer leading-snug">
                {previewTitle}
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed line-clamp-2">
                {previewDescription}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Manufacturer Information (collapsible) */}
      <CollapsibleSection
        title="Manufacturer Information"
        subtitle="Manufacturer details for compliance"
        icon={<Factory size={16} className="text-blue-500" />}
        gradientFrom="from-blue-50"
      >
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Manufacturer Name</label>
          <input
            value={values.manufacturer_name}
            onChange={(e) => update('manufacturer_name', e.target.value)}
            placeholder="e.g., ACI Limited, Unilever Bangladesh"
            className={inputOk}
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Manufacturer Address</label>
          <textarea
            value={values.manufacturer_address}
            onChange={(e) => update('manufacturer_address', e.target.value)}
            rows={2}
            placeholder="Full manufacturer address"
            className={`${inputOk} resize-none`}
          />
        </div>
      </CollapsibleSection>

      {/* Seller & Legal Information (collapsible) */}
      <CollapsibleSection
        title="Seller & Legal Information"
        subtitle="Seller details and legal notices"
        icon={<Scale size={16} className="text-orange-500" />}
        gradientFrom="from-orange-50"
      >
        {/* Row 1: Seller Name + License No */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Seller Name</label>
            <input
              value={values.seller_name}
              onChange={(e) => update('seller_name', e.target.value)}
              placeholder="Seller or distributor name"
              className={inputOk}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Seller License No.</label>
            <input
              value={values.seller_license_no}
              onChange={(e) => update('seller_license_no', e.target.value)}
              placeholder="Trade/BSTI license number"
              className={inputOk}
            />
          </div>
        </div>

        {/* Row 2: Seller Address */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Seller Address</label>
          <textarea
            value={values.seller_address}
            onChange={(e) => update('seller_address', e.target.value)}
            rows={2}
            placeholder="Full seller address"
            className={`${inputOk} resize-none`}
          />
        </div>

        {/* Row 3: Customer Care */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Customer Care Details</label>
          <textarea
            value={values.customer_care_details}
            onChange={(e) => update('customer_care_details', e.target.value)}
            rows={2}
            placeholder="Email: support@..., Phone: 16xxx, Hours: 9am-6pm"
            className={`${inputOk} resize-none`}
          />
        </div>

        {/* Row 4: Disclaimer */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Disclaimer</label>
          <textarea
            value={values.disclaimer}
            onChange={(e) => update('disclaimer', e.target.value)}
            rows={3}
            placeholder="Legal disclaimer or product notice..."
            className={`${inputOk} resize-none`}
          />
        </div>
      </CollapsibleSection>
    </div>
  );
}
