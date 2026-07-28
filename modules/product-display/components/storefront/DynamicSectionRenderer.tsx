/**
 * DynamicSectionRenderer — Renders layout sections from the resolved display config.
 * Used on the public product detail page to replace hardcoded info sections.
 */
'use client';

import React from 'react';
import type { LayoutSection, ResolvedDisplayPayload, FieldDataType } from '../../types/display.types';
import { renderField } from '../../registry/fieldRenderers';
import { RelatedProductsSection } from './RelatedProductsSection';

interface DynamicSectionRendererProps {
  displayConfig: ResolvedDisplayPayload;
  productId: number;
}

export function DynamicSectionRenderer({ displayConfig, productId }: DynamicSectionRendererProps) {
  const { layout_config, resolved_values, custom_attributes } = displayConfig;
  const sections = layout_config?.sections || [];

  // Sort by order
  const sorted = [...sections].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  if (sorted.length === 0) return null;

  return (
    <div className="space-y-6 mt-8">
      {sorted.map((section) => (
        <SectionBlock
          key={section.key}
          section={section}
          resolvedValues={resolved_values}
          customAttributes={custom_attributes}
          productId={productId}
        />
      ))}
    </div>
  );
}

// ─── Individual Section Block ────────────────────────────────

function SectionBlock({
  section,
  resolvedValues,
  customAttributes,
  productId,
}: {
  section: LayoutSection;
  resolvedValues: Record<string, any>;
  customAttributes: Array<{ id: number; field_key: string; label: string; data_type: FieldDataType }>;
  productId: number;
}) {
  switch (section.type) {
    case 'FIELD_LIST':
      return (
        <FieldListSection
          section={section}
          resolvedValues={resolvedValues}
          customAttributes={customAttributes}
        />
      );

    case 'HTML_BLOCK':
      return <HtmlBlockSection section={section} />;

    case 'RELATED_PRODUCTS':
      return <RelatedProductsSection title={section.title} productId={productId} />;

    default:
      return null;
  }
}

// ─── FIELD_LIST Section ──────────────────────────────────────

function FieldListSection({
  section,
  resolvedValues,
  customAttributes,
}: {
  section: LayoutSection;
  resolvedValues: Record<string, any>;
  customAttributes: Array<{ id: number; field_key: string; label: string; data_type: FieldDataType }>;
}) {
  const fields = section.fields || [];
  const hideFieldLabel = section.hide_field_label === true;

  // Collect rendered fields, filtering out nulls
  const renderedFields: React.ReactNode[] = [];

  for (const fieldKey of fields) {
    const value = resolvedValues[fieldKey];
    if (value === null || value === undefined || value === '') continue;

    // Find data_type: check custom attributes first, then fall back to heuristic
    const customAttr = customAttributes.find((ca) => ca.field_key === fieldKey);
    const dataType: FieldDataType = customAttr?.data_type || guessDataType(fieldKey, value);
    const label = customAttr?.label;

    const rendered = renderField(fieldKey, dataType, value, label, hideFieldLabel);
    if (rendered) {
      renderedFields.push(
        <React.Fragment key={fieldKey}>{rendered}</React.Fragment>
      );
    }
  }

  // Also render compliance badges as a grouped row
  const complianceBadgeKeys = ['bsti_approved', 'halal_certified', 'made_in_bangladesh', 'is_hypoallergenic'];
  const hasBadgeGroup = fields.some((f) => complianceBadgeKeys.includes(f));
  const badgeFields = hasBadgeGroup
    ? fields.filter((f) => complianceBadgeKeys.includes(f) && resolvedValues[f])
    : [];

  // If ALL fields in this section are badge fields, render them inline
  const allAreBadges = fields.every((f) => complianceBadgeKeys.includes(f));

  if (renderedFields.length === 0) return null;

  return (
    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
      <div className="px-5 py-3 bg-gray-50 border-b border-gray-100">
        <h3 className="text-sm font-bold text-gray-800">{section.title}</h3>
      </div>
      <div className="px-5 py-3">
        {allAreBadges && badgeFields.length > 0 ? (
          <div className="flex flex-wrap gap-2 py-2">
            {renderedFields}
          </div>
        ) : (
          <div>{renderedFields}</div>
        )}
      </div>
    </div>
  );
}

// ─── HTML_BLOCK Section ──────────────────────────────────────

function HtmlBlockSection({ section }: { section: LayoutSection }) {
  if (!section.content) return null;

  return (
    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
      <div className="px-5 py-3 bg-gray-50 border-b border-gray-100">
        <h3 className="text-sm font-bold text-gray-800">{section.title}</h3>
      </div>
      <div className="px-5 py-4">
        <div
          className="prose prose-sm max-w-none text-gray-700"
          dangerouslySetInnerHTML={{ __html: section.content }}
        />
      </div>
    </div>
  );
}

// ─── Helper: guess data type from field key / value ──────────

function guessDataType(fieldKey: string, value: any): FieldDataType {
  if (typeof value === 'boolean') return 'BOOLEAN';
  if (typeof value === 'number') return 'NUMBER';
  if (Array.isArray(value)) return 'LIST';
  if (typeof value === 'object' && value !== null) return 'KEY_VALUE_LIST';
  if (typeof value === 'string') {
    if (/<[^>]+>/.test(value)) return 'RICH_TEXT';
    if (/^https?:\/\//.test(value)) return 'URL';
  }
  return 'TEXT';
}
