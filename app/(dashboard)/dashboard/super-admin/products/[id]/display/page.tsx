/**
 * Product Display Manager — Admin CMS Page
 * Route: /dashboard/super-admin/products/[id]/display
 *
 * Two-column layout:
 *   Left (60%): Template selector, field toggles, section builder, custom fields, related products
 *   Right (40%): Live preview pane
 */
'use client';

import React, { useState, useEffect, useCallback, use } from 'react';
import Link from 'next/link';
import {
  ArrowLeft, Save, RotateCcw, Loader2, Layout, Eye,
  ToggleLeft, ToggleRight, Plus, Trash2, GripVertical,
  ChevronDown, ChevronRight, Settings, Type, Hash,
  Link as LinkIcon, List, FileText, Check, X, AlertTriangle,
} from 'lucide-react';
import toast from 'react-hot-toast';

// Hooks
import {
  useProductDisplayConfig,
  useFieldRegistry,
  useDisplayTemplates,
  useUpsertDisplayConfig,
  useResetDisplayConfig,
  useAddCustomField,
  useUpdateCustomField,
  useDeleteCustomField,
  useRelatedProducts,
  useAddRelatedProduct,
  useRemoveRelatedProduct,
} from '@/modules/product-display/hooks';
import { useProducts } from '@/modules/catalog/hooks';

// Types
import type {
  LayoutSection,
  ResolvedDisplayPayload,
  FieldDefinition,
  ProductTypeTemplate,
  CreateCustomAttributeRequest,
  FieldDataType,
} from '@/modules/product-display/types/display.types';

// Storefront preview components
import { DynamicSectionRenderer } from '@/modules/product-display/components/storefront/DynamicSectionRenderer';

// Field → Section mapping (single source of truth for default sections)
import { getDefaultSectionForField, DEFAULT_SECTION_TITLES, type SectionKey } from '@/modules/product-display/config/field-section-map';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function ProductDisplayPage({ params }: PageProps) {
  const { id } = use(params);
  const productId = parseInt(id, 10);

  // ─── Data fetching ──────────────────────────────────────────
  const { data: displayConfig, isLoading: configLoading } = useProductDisplayConfig(productId, 'admin');
  const { data: fields } = useFieldRegistry(displayConfig?.product_type || undefined);
  const { data: templates } = useDisplayTemplates();
  const { data: relatedProducts } = useRelatedProducts(productId);
  const { data: productsData } = useProducts({ page: 1, limit: 100 });

  // ─── Mutations ──────────────────────────────────────────────
  const upsertConfig = useUpsertDisplayConfig(productId);
  const resetConfig = useResetDisplayConfig(productId);
  const addCustomField = useAddCustomField(productId);
  const updateCustomField = useUpdateCustomField(productId);
  const deleteCustomField = useDeleteCustomField(productId);
  const addRelated = useAddRelatedProduct(productId);
  const removeRelated = useRemoveRelatedProduct(productId);

  // ─── Local state (in-memory form) ──────────────────────────
  const [layoutConfig, setLayoutConfig] = useState<{ sections: LayoutSection[] }>({ sections: [] });
  const [cardConfig, setCardConfig] = useState<Record<string, any>>({});
  const [selectedTemplateId, setSelectedTemplateId] = useState<number | null>(null);
  const [isCustom, setIsCustom] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [activePanel, setActivePanel] = useState<string>('fields');
  const [showAddCustomField, setShowAddCustomField] = useState(false);
  const [showAddRelated, setShowAddRelated] = useState(false);

  // Sync from server data
  useEffect(() => {
    if (displayConfig) {
      setLayoutConfig(displayConfig.layout_config || { sections: [] });
      setCardConfig(displayConfig.card_config || {});
      setIsDirty(false);
    }
  }, [displayConfig]);

  // ─── Visibility helpers (derived from layoutConfig.sections) ─

  /**
   * A field is visible if and only if it appears in any section's `fields[]` array.
   */
  const isFieldVisible = useCallback(
    (fieldKey: string): boolean => {
      return layoutConfig.sections.some(
        (s) => s.type === 'FIELD_LIST' && (s.fields || []).includes(fieldKey),
      );
    },
    [layoutConfig.sections],
  );

  // ─── Handlers ──────────────────────────────────────────────

  /**
   * Toggle a field's visibility by adding/removing it from layout sections.
   * - If already in a section → remove from ALL sections
   * - If not in any section → add to `targetSectionKey` (or default from field-section-map)
   */
  const toggleField = (fieldKey: string, targetSectionKey?: string) => {
    setLayoutConfig((prev) => {
      const alreadyVisible = prev.sections.some(
        (s) => s.type === 'FIELD_LIST' && (s.fields || []).includes(fieldKey),
      );

      if (alreadyVisible) {
        // Remove field from ALL sections
        const updated = prev.sections.map((s) => {
          if (s.type !== 'FIELD_LIST') return s;
          const filtered = (s.fields || []).filter((fk: string) => fk !== fieldKey);
          return { ...s, fields: filtered };
        });
        return { sections: updated };
      } else {
        // Add field to the target section (or default)
        const sectionKey = targetSectionKey || getDefaultSectionForField(fieldKey);
        const existingSection = prev.sections.find(
          (s) => s.key === sectionKey && s.type === 'FIELD_LIST',
        );

        if (existingSection) {
          // Append to existing section
          const updated = prev.sections.map((s) =>
            s.key === sectionKey && s.type === 'FIELD_LIST'
              ? { ...s, fields: [...(s.fields || []), fieldKey] }
              : s,
          );
          return { sections: updated };
        } else {
          // Create a new section
          const newSection: LayoutSection = {
            key: sectionKey,
            type: 'FIELD_LIST',
            title: DEFAULT_SECTION_TITLES[sectionKey as SectionKey] || sectionKey,
            order: prev.sections.length,
            fields: [fieldKey],
          };
          return { sections: [...prev.sections, newSection] };
        }
      }
    });
    setIsDirty(true);
  };

  const handleSave = () => {
    upsertConfig.mutate({
      is_custom: isCustom,
      template_id: selectedTemplateId,
      layout_config: layoutConfig,
      card_config: cardConfig,
    });
    setIsDirty(false);
  };

  const handleReset = () => {
    if (confirm('Reset display config to template defaults? This removes all per-product overrides.')) {
      resetConfig.mutate();
      setIsCustom(false);
      setSelectedTemplateId(null);
    }
  };

  const handleAddCustomField = (data: CreateCustomAttributeRequest) => {
    addCustomField.mutate(data, {
      onSuccess: () => setShowAddCustomField(false),
    });
  };

  // Build preview config from local layoutConfig + server resolved_values.
  // Since mode='admin' returns ALL field values from the backend,
  // the sections themselves control what gets rendered — no client-side filtering needed.
  const previewConfig: ResolvedDisplayPayload | null = displayConfig
    ? {
        ...displayConfig,
        layout_config: layoutConfig,
        card_config: cardConfig,
        // resolved_values already contains ALL field values (admin mode)
      }
    : null;

  // ─── Loading state ─────────────────────────────────────────

  if (configLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center gap-3 text-gray-500">
          <Loader2 size={20} className="animate-spin" />
          <span className="text-sm font-medium">Loading display configuration...</span>
        </div>
      </div>
    );
  }

  if (!displayConfig) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle size={40} className="text-amber-500 mx-auto mb-3" />
          <p className="text-gray-600 font-medium">Product not found or display config failed to load.</p>
          <Link href={`/dashboard/super-admin/products/${productId}`} className="text-sm text-violet-600 mt-2 inline-block hover:underline">
            ← Back to Product
          </Link>
        </div>
      </div>
    );
  }

  const allProducts = productsData?.data || productsData || [];
  const productsList = Array.isArray(allProducts) ? allProducts : [];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ─── Header ─────────────────────────────────────────── */}
      <div className="sticky top-0 z-30 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-[1600px] mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href={`/dashboard/super-admin/products/${productId}`}
              className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
            >
              <ArrowLeft size={18} />
            </Link>
            <div>
              <h1 className="text-base font-bold text-gray-900">Display Manager</h1>
              <p className="text-xs text-gray-500 mt-0.5">
                {displayConfig.product_name} · <span className="capitalize">{displayConfig.product_type || 'default'}</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleReset}
              disabled={resetConfig.isPending}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              <RotateCcw size={14} />
              Reset to Template
            </button>
            <button
              onClick={handleSave}
              disabled={upsertConfig.isPending || !isDirty}
              className="flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-violet-600 rounded-xl hover:bg-violet-700 transition-colors disabled:opacity-50 shadow-sm"
            >
              {upsertConfig.isPending ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
              Save Configuration
            </button>
          </div>
        </div>
      </div>

      {/* ─── Two-Column Layout ──────────────────────────────── */}
      <div className="max-w-[1600px] mx-auto px-6 py-6">
        <div className="flex gap-6">
          {/* ─── Left Panel (60%) ──────────────────────────── */}
          <div className="w-[60%] space-y-5">
            {/* Template Selector */}
            <TemplateSelectorPanel
              templates={templates || []}
              selectedId={selectedTemplateId}
              isCustom={isCustom}
              onSelectTemplate={(id) => {
                setSelectedTemplateId(id);
                setIsCustom(false);
                setIsDirty(true);
              }}
              onSetCustom={() => {
                setIsCustom(true);
                setSelectedTemplateId(null);
                setIsDirty(true);
              }}
            />

            {/* Navigation Tabs */}
            <div className="flex gap-1 bg-white border border-gray-200 rounded-xl p-1">
              {[
                { key: 'fields', label: 'Field Visibility', icon: ToggleLeft },
                { key: 'sections', label: 'Sections', icon: Layout },
                { key: 'custom', label: 'Custom Fields', icon: Plus },
                { key: 'related', label: 'Related Products', icon: LinkIcon },
              ].map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setActivePanel(key)}
                  className={`flex-1 flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-semibold rounded-lg transition-all ${
                    activePanel === key
                      ? 'bg-violet-50 text-violet-700 shadow-sm'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Icon size={14} />
                  {label}
                </button>
              ))}
            </div>

            {/* Active Panel Content */}
            {activePanel === 'fields' && (
              <FieldTogglePanel
                fields={fields || []}
                isFieldVisible={isFieldVisible}
                onToggle={toggleField}
              />
            )}

            {activePanel === 'sections' && (
              <SectionBuilderPanel
                sections={layoutConfig.sections}
                onSectionsChange={(sections) => {
                  setLayoutConfig({ sections });
                  setIsDirty(true);
                }}
              />
            )}

            {activePanel === 'custom' && (
              <CustomFieldsPanel
                customAttributes={displayConfig.custom_attributes}
                showAddForm={showAddCustomField}
                onToggleAdd={() => setShowAddCustomField(!showAddCustomField)}
                onAdd={handleAddCustomField}
                onDelete={(fieldId) => deleteCustomField.mutate(fieldId)}
                isAdding={addCustomField.isPending}
              />
            )}

            {activePanel === 'related' && (
              <RelatedProductsPanel
                relatedProducts={relatedProducts || []}
                allProducts={productsList}
                productId={productId}
                showAddForm={showAddRelated}
                onToggleAdd={() => setShowAddRelated(!showAddRelated)}
                onAdd={(relatedId) =>
                  addRelated.mutate({ related_id: relatedId, relation_type: 'RELATED' })
                }
                onRemove={(relatedId) => removeRelated.mutate(relatedId)}
                isAdding={addRelated.isPending}
              />
            )}
          </div>

          {/* ─── Right Panel (40%) — Live Preview ──────────── */}
          <div className="w-[40%]">
            <div className="sticky top-20">
              <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                <div className="px-5 py-3 bg-gradient-to-r from-violet-50 to-purple-50 border-b border-gray-100 flex items-center gap-2">
                  <Eye size={14} className="text-violet-600" />
                  <span className="text-xs font-bold text-violet-700">Live Preview</span>
                  <span className="ml-auto text-[10px] text-violet-500 font-medium">Updates instantly</span>
                </div>
                <div className="p-4 max-h-[calc(100vh-180px)] overflow-y-auto bg-gray-50">
                  {previewConfig ? (
                    <div className="transform scale-[0.85] origin-top">
                      <DynamicSectionRenderer
                        displayConfig={previewConfig}
                        productId={productId}
                      />
                    </div>
                  ) : (
                    <div className="text-center text-gray-400 py-12 text-sm">
                      No configuration to preview
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// SUB-COMPONENTS
// ═══════════════════════════════════════════════════════════════

// ─── Template Selector ──────────────────────────────────────

function TemplateSelectorPanel({
  templates,
  selectedId,
  isCustom,
  onSelectTemplate,
  onSetCustom,
}: {
  templates: ProductTypeTemplate[];
  selectedId: number | null;
  isCustom: boolean;
  onSelectTemplate: (id: number) => void;
  onSetCustom: () => void;
}) {
  const [open, setOpen] = useState(false);

  const current = isCustom
    ? 'Fully Custom'
    : templates.find((t) => t.id === selectedId)?.name || 'Auto (from product type)';

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Settings size={16} className="text-violet-600" />
          <h3 className="text-sm font-bold text-gray-800">Template</h3>
        </div>
        <span className="text-xs text-gray-400">Defines default field visibility & layout</span>
      </div>
      <div className="relative">
        <button
          onClick={() => setOpen(!open)}
          className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors"
        >
          <span>{current}</span>
          <ChevronDown size={16} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-gray-200 rounded-xl shadow-xl z-50 max-h-60 overflow-y-auto py-1">
              <button
                onClick={() => { onSelectTemplate(0); setOpen(false); }}
                className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 text-gray-600"
              >
                Auto (from product type)
              </button>
              {templates.map((t) => (
                <button
                  key={t.id}
                  onClick={() => { onSelectTemplate(t.id); setOpen(false); }}
                  className={`w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 flex items-center justify-between ${
                    selectedId === t.id ? 'bg-violet-50 text-violet-700 font-semibold' : 'text-gray-700'
                  }`}
                >
                  <span>{t.name}</span>
                  <span className="text-[10px] text-gray-400 font-mono">{t.product_type}</span>
                </button>
              ))}
              <hr className="my-1 border-gray-100" />
              <button
                onClick={() => { onSetCustom(); setOpen(false); }}
                className={`w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 font-medium ${
                  isCustom ? 'bg-violet-50 text-violet-700' : 'text-orange-600'
                }`}
              >
                ✦ Fully Custom Layout
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Field Toggle Grid ──────────────────────────────────────

function FieldTogglePanel({
  fields,
  isFieldVisible,
  onToggle,
}: {
  fields: FieldDefinition[];
  isFieldVisible: (key: string) => boolean;
  onToggle: (key: string) => void;
}) {
  const BLOCKED = ['cost_price', 'sku'];
  const grouped = {
    'Product Fields': fields.filter((f) => f.source === 'PRODUCT_CORE'),
    'Variant Fields': fields.filter((f) => f.source === 'VARIANT_CORE'),
    'Media': fields.filter((f) => f.source === 'MEDIA'),
    'Custom Attributes': fields.filter((f) => f.source === 'CUSTOM_ATTRIBUTE'),
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      <div className="px-5 py-3 bg-gray-50 border-b border-gray-100">
        <p className="text-xs text-gray-500">Toggle which fields are visible on the storefront product page</p>
      </div>
      <div className="divide-y divide-gray-50">
        {Object.entries(grouped).map(([group, items]) => {
          if (items.length === 0) return null;
          return (
            <div key={group} className="px-5 py-4">
              <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">{group}</h4>
              <div className="grid grid-cols-2 gap-2">
                {items.map((field) => {
                  const isBlocked = BLOCKED.includes(field.field_key);
                  const isVisible = isFieldVisible(field.field_key);
                  return (
                    <button
                      key={field.field_key}
                      onClick={() => !isBlocked && onToggle(field.field_key)}
                      disabled={isBlocked}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left transition-all text-sm ${
                        isBlocked
                          ? 'bg-red-50 text-red-300 cursor-not-allowed'
                          : isVisible
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-gray-50 text-gray-500 border border-gray-100 hover:border-gray-200'
                      }`}
                    >
                      {isBlocked ? (
                        <X size={14} className="flex-shrink-0" />
                      ) : isVisible ? (
                        <ToggleRight size={16} className="flex-shrink-0 text-emerald-600" />
                      ) : (
                        <ToggleLeft size={16} className="flex-shrink-0" />
                      )}
                      <span className="truncate font-medium text-xs">{field.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Section Builder ─────────────────────────────────────────

function SectionBuilderPanel({
  sections,
  onSectionsChange,
}: {
  sections: LayoutSection[];
  onSectionsChange: (sections: LayoutSection[]) => void;
}) {
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const sorted = [...sections].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const moveSection = (index: number, direction: 'up' | 'down') => {
    const updated = [...sorted];
    const swapIdx = direction === 'up' ? index - 1 : index + 1;
    if (swapIdx < 0 || swapIdx >= updated.length) return;
    [updated[index], updated[swapIdx]] = [updated[swapIdx], updated[index]];
    updated.forEach((s, i) => (s.order = i));
    onSectionsChange(updated);
  };

  const updateSectionTitle = (key: string, title: string) => {
    onSectionsChange(sections.map((s) => (s.key === key ? { ...s, title } : s)));
  };

  const addHtmlSection = () => {
    const key = `html_${Date.now()}`;
    onSectionsChange([
      ...sections,
      { key, type: 'HTML_BLOCK', title: 'New Content Block', order: sections.length, content: '' },
    ]);
  };

  const addRelatedSection = () => {
    if (sections.some((s) => s.type === 'RELATED_PRODUCTS')) {
      toast.error('Only one Related Products section is allowed');
      return;
    }
    onSectionsChange([
      ...sections,
      { key: 'related_products', type: 'RELATED_PRODUCTS', title: 'Related Products', order: sections.length },
    ]);
  };

  const removeSection = (key: string) => {
    onSectionsChange(sections.filter((s) => s.key !== key));
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      <div className="px-5 py-3 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
        <p className="text-xs text-gray-500">Reorder and configure layout sections</p>
        <div className="flex gap-1">
          <button
            onClick={addHtmlSection}
            className="text-[10px] font-semibold px-2.5 py-1.5 bg-violet-50 text-violet-600 rounded-lg hover:bg-violet-100 transition-colors"
          >
            + HTML Block
          </button>
          <button
            onClick={addRelatedSection}
            className="text-[10px] font-semibold px-2.5 py-1.5 bg-orange-50 text-orange-600 rounded-lg hover:bg-orange-100 transition-colors"
          >
            + Related Products
          </button>
        </div>
      </div>
      <div className="divide-y divide-gray-50">
        {sorted.map((section, idx) => (
          <div key={section.key} className="px-5 py-3">
            <div className="flex items-center gap-3">
              <GripVertical size={14} className="text-gray-300 flex-shrink-0 cursor-grab" />
              <div className="flex gap-1">
                <button
                  onClick={() => moveSection(idx, 'up')}
                  disabled={idx === 0}
                  className="text-gray-400 hover:text-gray-600 disabled:opacity-30 text-xs"
                >
                  ▲
                </button>
                <button
                  onClick={() => moveSection(idx, 'down')}
                  disabled={idx === sorted.length - 1}
                  className="text-gray-400 hover:text-gray-600 disabled:opacity-30 text-xs"
                >
                  ▼
                </button>
              </div>
              <button
                onClick={() => setExpandedKey(expandedKey === section.key ? null : section.key)}
                className="flex items-center gap-2 flex-1 text-left"
              >
                {expandedKey === section.key ? (
                  <ChevronDown size={14} className="text-gray-400" />
                ) : (
                  <ChevronRight size={14} className="text-gray-400" />
                )}
                <span className="text-sm font-semibold text-gray-700">{section.title}</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                  section.type === 'FIELD_LIST' ? 'bg-blue-50 text-blue-600' :
                  section.type === 'HTML_BLOCK' ? 'bg-purple-50 text-purple-600' :
                  'bg-orange-50 text-orange-600'
                }`}>
                  {section.type.replace('_', ' ')}
                </span>
              </button>
              {section.type !== 'FIELD_LIST' && (
                <button
                  onClick={() => removeSection(section.key)}
                  className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                >
                  <Trash2 size={12} />
                </button>
              )}
            </div>
            {expandedKey === section.key && (
              <div className="mt-3 ml-10 space-y-2">
                <label className="block text-xs text-gray-500 font-medium">Section Title</label>
                <input
                  type="text"
                  value={section.title}
                  onChange={(e) => updateSectionTitle(section.key, e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-violet-200 focus:border-violet-400 outline-none"
                />
                {section.type === 'FIELD_LIST' && section.fields && (
                  <div className="mt-2">
                    <span className="text-xs text-gray-400">Fields: {section.fields.join(', ')}</span>
                  </div>
                )}
                {section.type === 'HTML_BLOCK' && (
                  <div className="mt-2">
                    <label className="block text-xs text-gray-500 font-medium mb-1">HTML Content</label>
                    <textarea
                      value={section.content || ''}
                      onChange={(e) => {
                        onSectionsChange(
                          sections.map((s) => s.key === section.key ? { ...s, content: e.target.value } : s)
                        );
                      }}
                      rows={6}
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg font-mono focus:ring-2 focus:ring-violet-200 focus:border-violet-400 outline-none"
                      placeholder="<p>Enter HTML content here...</p>"
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
        {sorted.length === 0 && (
          <div className="px-5 py-8 text-center text-gray-400 text-sm">
            No sections configured. Add a section above or select a template.
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Custom Fields Panel ─────────────────────────────────────

function CustomFieldsPanel({
  customAttributes,
  showAddForm,
  onToggleAdd,
  onAdd,
  onDelete,
  isAdding,
}: {
  customAttributes: Array<{ id: number; field_key: string; label: string; data_type: FieldDataType }>;
  showAddForm: boolean;
  onToggleAdd: () => void;
  onAdd: (data: CreateCustomAttributeRequest) => void;
  onDelete: (fieldId: number) => void;
  isAdding: boolean;
}) {
  const [newField, setNewField] = useState<CreateCustomAttributeRequest>({
    field_key: '', label: '', data_type: 'TEXT', value: '',
  });

  const DATA_TYPES: { value: FieldDataType; label: string; icon: React.ElementType }[] = [
    { value: 'TEXT', label: 'Text', icon: Type },
    { value: 'RICH_TEXT', label: 'Rich Text', icon: FileText },
    { value: 'NUMBER', label: 'Number', icon: Hash },
    { value: 'BOOLEAN', label: 'Yes/No', icon: ToggleLeft },
    { value: 'URL', label: 'URL', icon: LinkIcon },
    { value: 'LIST', label: 'List', icon: List },
    { value: 'KEY_VALUE_LIST', label: 'Key-Value', icon: List },
  ];

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      <div className="px-5 py-3 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
        <p className="text-xs text-gray-500">Custom attributes not in the product schema</p>
        <button
          onClick={onToggleAdd}
          className="text-[10px] font-semibold px-2.5 py-1.5 bg-violet-50 text-violet-600 rounded-lg hover:bg-violet-100 transition-colors"
        >
          {showAddForm ? 'Cancel' : '+ Add Field'}
        </button>
      </div>

      {showAddForm && (
        <div className="px-5 py-4 border-b border-gray-100 bg-violet-50/30 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-500 font-medium mb-1">Field Key</label>
              <input
                type="text"
                value={newField.field_key}
                onChange={(e) => setNewField({ ...newField, field_key: e.target.value.toLowerCase().replace(/\s+/g, '_') })}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-violet-200"
                placeholder="e.g. nutrition_facts"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 font-medium mb-1">Label</label>
              <input
                type="text"
                value={newField.label}
                onChange={(e) => setNewField({ ...newField, label: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-violet-200"
                placeholder="e.g. Nutrition Facts"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-500 font-medium mb-1">Data Type</label>
            <div className="flex flex-wrap gap-1.5">
              {DATA_TYPES.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  onClick={() => setNewField({ ...newField, data_type: value })}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    newField.data_type === value
                      ? 'bg-violet-100 text-violet-700 border border-violet-200'
                      : 'bg-white text-gray-500 border border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <Icon size={12} />
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-500 font-medium mb-1">Value (optional)</label>
            <textarea
              value={newField.value || ''}
              onChange={(e) => setNewField({ ...newField, value: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-violet-200"
              placeholder="Enter value or JSON..."
            />
          </div>
          <button
            onClick={() => onAdd(newField)}
            disabled={!newField.field_key || !newField.label || isAdding}
            className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white text-sm font-semibold rounded-lg hover:bg-violet-700 disabled:opacity-50 transition-colors"
          >
            {isAdding ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
            Add Custom Field
          </button>
        </div>
      )}

      <div className="divide-y divide-gray-50">
        {customAttributes.map((attr) => (
          <div key={attr.id} className="px-5 py-3 flex items-center justify-between">
            <div>
              <span className="text-sm font-medium text-gray-700">{attr.label}</span>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[10px] text-gray-400 font-mono">{attr.field_key}</span>
                <span className="text-[10px] px-1.5 py-0.5 bg-gray-100 text-gray-500 rounded font-medium">
                  {attr.data_type}
                </span>
              </div>
            </div>
            <button
              onClick={() => {
                if (confirm(`Remove custom field "${attr.label}"?`)) onDelete(attr.id);
              }}
              className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
        {customAttributes.length === 0 && !showAddForm && (
          <div className="px-5 py-8 text-center text-gray-400 text-sm">
            No custom fields added yet
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Related Products Panel ──────────────────────────────────

function RelatedProductsPanel({
  relatedProducts,
  allProducts,
  productId,
  showAddForm,
  onToggleAdd,
  onAdd,
  onRemove,
  isAdding,
}: {
  relatedProducts: any[];
  allProducts: any[];
  productId: number;
  showAddForm: boolean;
  onToggleAdd: () => void;
  onAdd: (relatedId: number) => void;
  onRemove: (relatedId: number) => void;
  isAdding: boolean;
}) {
  const [searchTerm, setSearchTerm] = useState('');

  const existingIds = new Set([productId, ...relatedProducts.map((r: any) => r.related_id)]);
  const filtered = allProducts
    .filter((p: any) => !existingIds.has(p.id))
    .filter((p: any) => p.name.toLowerCase().includes(searchTerm.toLowerCase()))
    .slice(0, 10);

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      <div className="px-5 py-3 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
        <p className="text-xs text-gray-500">Cross-sell and upsell products</p>
        <button
          onClick={onToggleAdd}
          className="text-[10px] font-semibold px-2.5 py-1.5 bg-violet-50 text-violet-600 rounded-lg hover:bg-violet-100 transition-colors"
        >
          {showAddForm ? 'Done' : '+ Add Product'}
        </button>
      </div>

      {showAddForm && (
        <div className="px-5 py-4 border-b border-gray-100 bg-violet-50/30">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-violet-200 mb-2"
            placeholder="Search products..."
          />
          <div className="space-y-1 max-h-48 overflow-y-auto">
            {filtered.map((p: any) => (
              <button
                key={p.id}
                onClick={() => onAdd(p.id)}
                disabled={isAdding}
                className="w-full flex items-center justify-between px-3 py-2 text-sm text-gray-700 hover:bg-white rounded-lg transition-colors"
              >
                <span className="truncate">{p.name}</span>
                <Plus size={14} className="text-violet-600 flex-shrink-0" />
              </button>
            ))}
            {filtered.length === 0 && (
              <p className="text-xs text-gray-400 text-center py-3">No products found</p>
            )}
          </div>
        </div>
      )}

      <div className="divide-y divide-gray-50">
        {relatedProducts.map((rel: any) => (
          <div key={rel.id} className="px-5 py-3 flex items-center justify-between">
            <div>
              <span className="text-sm font-medium text-gray-700">
                {rel.related?.name || `Product #${rel.related_id}`}
              </span>
              <span className="text-[10px] text-gray-400 ml-2 font-medium">{rel.relation_type}</span>
            </div>
            <button
              onClick={() => onRemove(rel.related_id)}
              className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
        {relatedProducts.length === 0 && !showAddForm && (
          <div className="px-5 py-8 text-center text-gray-400 text-sm">
            No related products added yet
          </div>
        )}
      </div>
    </div>
  );
}
