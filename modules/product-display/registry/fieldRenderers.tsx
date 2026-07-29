/**
 * Field Renderer Registry — Maps field_key to specific JSX renderers.
 * Falls back to generic renderers based on data_type for unknown fields.
 */
'use client';

import React from 'react';
import {
  TextRow,
  ListRow,
  BadgeList,
  RichTextBlock,
  KeyValueTable,
  ComplianceBadge,
  BooleanRow,
  VideoEmbed,
  GalleryCarousel,
  PriceBlock,
  Model3DViewer,
  BadgeChip,
  FileDownloadLink,
} from '../components/storefront/FieldRendererComponents';
import type { FieldDataType } from '../types/display.types';

interface RenderCtx {
  fieldKey: string;
  label?: string;
  hideLabel?: boolean;
}

// ─── Named field renderers ───────────────────────────────────

const FIELD_RENDERERS: Record<string, (value: any, ctx: RenderCtx) => React.ReactNode> = {
  // ── Media renderers ──
  gallery:             (v) => <GalleryCarousel images={Array.isArray(v) ? v : [v]} />,
  model_3d_url:        (v) => <Model3DViewer url={v as string} />,
  // ── Pricing renderers ──
  price:               (v, ctx) => {
    // PriceBlock will be rendered by the `price` key; compare_at_price is consumed here too.
    // The resolved_values object is not available in ctx, so price is rendered standalone.
    return <PriceBlock price={Number(v)} />;
  },
  compare_at_price:    (v, ctx) => {
    // compare_at_price is best rendered alongside price via PriceBlock.
    // As a standalone fallback, show strikethrough MRP.
    return (
      <div className="py-2 border-b border-gray-50 last:border-0">
        <span className="text-sm text-gray-400 line-through">৳{Number(v).toLocaleString('en-BD')}</span>
        <span className="text-[10px] text-gray-400 ml-2">MRP</span>
      </div>
    );
  },
  // ── Product core renderers ──
  category:            (v, ctx) => <TextRow label={ctx.hideLabel ? '' : 'Category'} value={v} />,
  brand:               (v, ctx) => <TextRow label={ctx.hideLabel ? '' : 'Brand'} value={v} />,
  tags:                (v) => <BadgeList items={v as string[]} />,
  product_type:        (v, ctx) => <TextRow label={ctx.hideLabel ? '' : 'Product Type'} value={v} />,
  model_name:          (v, ctx) => <TextRow label={ctx.hideLabel ? '' : 'Model Name'} value={v} />,
  fragrance:           (v, ctx) => <TextRow label={ctx.hideLabel ? '' : 'Fragrance'} value={v} />,
  item_form:           (v, ctx) => <TextRow label={ctx.hideLabel ? '' : 'Item Form'} value={v} />,
  key_features:        (v, ctx) => <ListRow label={ctx.hideLabel ? '' : 'Key Features'} items={v} />,
  packaging_type:      (v, ctx) => <TextRow label={ctx.hideLabel ? '' : 'Packaging Type'} value={v} />,
  material_type_free:  (v, ctx) => <TextRow label={ctx.hideLabel ? '' : 'Material Type'} value={v} />,
  ingredients:         (v, ctx) => <RichTextBlock label={ctx.hideLabel ? '' : 'Ingredients'} html={v} />,
  usage_instruction:   (v, ctx) => <RichTextBlock label={ctx.hideLabel ? '' : 'Usage Instructions'} html={v} />,
  is_hypoallergenic:   (v) => v && <ComplianceBadge label="Hypoallergenic" icon="shield" />,
  country_of_origin:   (v, ctx) => <TextRow label={ctx.hideLabel ? '' : 'Country of Origin'} value={v} />,
  shelf_life:          (v, ctx) => <TextRow label={ctx.hideLabel ? '' : 'Shelf Life'} value={v} />,
  manufacturer_info:   (v, ctx) => <KeyValueTable label={ctx.hideLabel ? '' : 'Manufacturer'} data={v} />,
  seller_info:         (v, ctx) => <KeyValueTable label={ctx.hideLabel ? '' : 'Seller Information'} data={v} />,
  disclaimer:          (v, ctx) => <RichTextBlock label={ctx.hideLabel ? '' : 'Disclaimer'} html={v} />,
  customer_care_details: (v, ctx) => <TextRow label={ctx.hideLabel ? '' : 'Customer Care'} value={v} />,
  bsti_approved:       (v) => v && <ComplianceBadge label="BSTI Approved" icon="shield" />,
  halal_certified:     (v) => v && <ComplianceBadge label="Halal Certified" icon="check" />,
  made_in_bangladesh:  (v) => v && <ComplianceBadge label="Made in Bangladesh" icon="flag" />,
  vat_applicable:      (v, ctx) => <BooleanRow label={ctx.hideLabel ? '' : 'VAT Applicable'} value={v} />,
  average_rating:      (v, ctx) => <TextRow label={ctx.hideLabel ? '' : 'Rating'} value={`${Number(v).toFixed(1)} / 5`} />,
  total_reviews:       (v, ctx) => <TextRow label={ctx.hideLabel ? '' : 'Reviews'} value={`${v} reviews`} />,
  description:         (v, ctx) => <RichTextBlock label={ctx.hideLabel ? '' : 'Description'} html={v} />,
  quantity_unit:       (v, ctx) => <TextRow label={ctx.hideLabel ? '' : 'Pack Size'} value={v} />,
  barcode:             (v, ctx) => <TextRow label={ctx.hideLabel ? '' : 'Barcode'} value={v} />,
  variant_attributes:  (v, ctx) => <KeyValueTable label={ctx.hideLabel ? '' : 'Specifications'} data={v} />,
  // ── Custom attribute renderers ──
  nutrition_facts:     (v, ctx) => <KeyValueTable label={ctx.hideLabel ? '' : 'Nutrition Facts'} data={v} />,
  warranty_details:    (v, ctx) => <RichTextBlock label={ctx.hideLabel ? '' : 'Warranty'} html={v} />,
  return_policy:       (v, ctx) => <RichTextBlock label={ctx.hideLabel ? '' : 'Return Policy'} html={v} />,
  video_url:           (v) => <VideoEmbed url={v as string} />,
  promotional_text:    (v, ctx) => <TextRow label={ctx.hideLabel ? '' : 'Promotion'} value={v} />,
  custom_badge:        (v) => <BadgeChip text={String(v)} />,
  downloadable_file:   (v) => {
    const val = typeof v === 'object' && v !== null ? v as Record<string, string> : { url: String(v) };
    return <FileDownloadLink url={val.url || String(v)} filename={val.filename} size={val.size} />;
  },
};

// ─── Generic renderers by data_type ──────────────────────────

function genericRenderer(dataType: FieldDataType, fieldKey: string, value: any, label?: string, hideLabel?: boolean): React.ReactNode {
  const displayLabel = hideLabel ? '' : (label || fieldKey.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()));

  switch (dataType) {
    case 'TEXT':
      return <TextRow label={displayLabel} value={String(value)} />;
    case 'RICH_TEXT':
      return <RichTextBlock label={displayLabel} html={String(value)} />;
    case 'NUMBER':
      return <TextRow label={displayLabel} value={String(value)} />;
    case 'BOOLEAN':
      return <BooleanRow label={displayLabel} value={Boolean(value)} />;
    case 'URL':
      if (/\.(mp4|webm|ogg)/.test(String(value)) || /youtube|youtu\.be/.test(String(value))) {
        return <VideoEmbed url={String(value)} />;
      }
      return (
        <div className="py-2 border-b border-gray-50">
          {displayLabel && <span className="text-sm text-gray-500 font-medium block mb-1">{displayLabel}</span>}
          <a href={String(value)} target="_blank" rel="noopener noreferrer"
             className="text-sm text-emerald-600 hover:underline">{String(value)}</a>
        </div>
      );
    case 'LIST':
      return <ListRow label={displayLabel} items={value} />;
    case 'KEY_VALUE_LIST':
      return <KeyValueTable label={displayLabel} data={value} />;
    case 'IMAGE':
      return <GalleryCarousel images={Array.isArray(value) ? value : [String(value)]} />;
    default:
      return <TextRow label={displayLabel} value={String(value)} />;
  }
}

// ─── Main render function ────────────────────────────────────

export function renderField(
  fieldKey: string,
  dataType: FieldDataType,
  value: unknown,
  label?: string,
  hideLabel?: boolean,
): React.ReactNode {
  if (value === null || value === undefined || value === '') return null;

  const renderer = FIELD_RENDERERS[fieldKey];
  if (renderer) {
    // For named renderers, if hideLabel is true, we pass a special ctx flag
    return renderer(value, { fieldKey, label, hideLabel });
  }

  return genericRenderer(dataType, fieldKey, value, label, hideLabel);
}
