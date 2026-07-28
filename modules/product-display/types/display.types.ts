/**
 * ============================================================
 * Product Display Types — TypeScript interfaces matching backend
 * ============================================================
 */

// ─── Enums ────────────────────────────────────────────────────

export type FieldDataType =
  | 'TEXT'
  | 'RICH_TEXT'
  | 'NUMBER'
  | 'BOOLEAN'
  | 'DATE'
  | 'URL'
  | 'LIST'
  | 'KEY_VALUE_LIST'
  | 'IMAGE';

export type FieldSource =
  | 'PRODUCT_CORE'
  | 'VARIANT_CORE'
  | 'MEDIA'
  | 'CUSTOM_ATTRIBUTE';

export type SectionType =
  | 'FIELD_LIST'
  | 'HTML_BLOCK'
  | 'RELATED_PRODUCTS';

export type RelationType =
  | 'RELATED'
  | 'UPSELL'
  | 'CROSS_SELL';

// ─── Entities ─────────────────────────────────────────────────

export interface FieldDefinition {
  id: number;
  field_key: string;
  label: string;
  data_type: FieldDataType;
  source: FieldSource;
  applicable_product_types: string[] | null;
  is_system: boolean;
  created_at: string;
}

export interface ProductTypeTemplate {
  id: number;
  name: string;
  product_type: string;
  visible_fields: Record<string, boolean>;
  layout_config: LayoutConfig;
  card_config: CardConfig;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductDisplayConfig {
  id: number;
  product_id: number;
  template_id: number | null;
  is_custom: boolean;
  visible_fields: Record<string, boolean> | null;
  layout_config: LayoutConfig | null;
  card_config: CardConfig | null;
  created_at: string;
  updated_at: string;
}

export interface ProductCustomAttribute {
  id: number;
  product_id: number;
  field_key: string;
  label: string;
  data_type: FieldDataType;
  value: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProductRelatedProduct {
  id: number;
  product_id: number;
  related_id: number;
  related: import('@/types/product.types').Product;
  relation_type: RelationType;
  sort_order: number;
}

// ─── Config Shapes ────────────────────────────────────────────

export interface LayoutSection {
  key: string;
  type: SectionType;
  title: string;
  order: number;
  /** For FIELD_LIST sections — which field_keys to render */
  fields?: string[];
  /** For HTML_BLOCK sections — sanitized HTML content */
  content?: string;
  /** When true, hide the field-level label (because it duplicates section title) */
  hide_field_label?: boolean;
}

export interface LayoutConfig {
  sections: LayoutSection[];
}

export interface CardConfig {
  show?: string[];
}

// ─── Resolved Display Payload (from GET /product-display/product/:id) ──

export interface ResolvedDisplayPayload {
  product_id: number;
  product_name: string;
  product_type: string | null;
  visible_fields: Record<string, boolean>;
  layout_config: LayoutConfig;
  card_config: CardConfig;
  resolved_values: Record<string, any>;
  custom_attributes: Array<{
    id: number;
    field_key: string;
    label: string;
    data_type: FieldDataType;
  }>;
}

// ─── DTOs (for mutations) ─────────────────────────────────────

export interface UpsertDisplayConfigRequest {
  is_custom?: boolean;
  template_id?: number | null;
  visible_fields?: Record<string, boolean>;
  layout_config?: LayoutConfig;
  card_config?: CardConfig;
}

export interface CreateTemplateRequest {
  name: string;
  product_type: string;
  visible_fields: Record<string, boolean>;
  layout_config: LayoutConfig;
  card_config: CardConfig;
  is_active?: boolean;
}

export interface UpdateTemplateRequest extends Partial<CreateTemplateRequest> {}

export interface CreateCustomAttributeRequest {
  field_key: string;
  label: string;
  data_type: FieldDataType;
  value?: string;
}

export interface UpdateCustomAttributeRequest {
  label?: string;
  value?: string;
}

export interface ReorderSectionsRequest {
  sections: Array<{ key: string; order: number }>;
}

export interface AddRelatedProductRequest {
  related_id: number;
  relation_type: RelationType;
  sort_order?: number;
}
