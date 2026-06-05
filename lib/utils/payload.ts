/**
 * ============================================================
 * Payload Builder — Product payload construction + cleanup
 * ============================================================
 * Ensures the correct payload shape is sent based on whether
 * the product has variants or not.
 *
 * Backend rules:
 * - If variants[] is provided with ≥1 item → root-level sku/price are OMITTED
 * - If variants[] is empty or absent → root-level sku and price are REQUIRED
 *
 * Phase 2: Added quantity, unit, compare_at_price support
 * ============================================================
 */

import type { CreateProductRequest, CreateVariantRequest } from '@/types/product.types';
import { UnitType, INTEGER_ONLY_UNITS } from '@/types/product.types';

// ── Form value types (strings from inputs, converted to numbers in payload) ──

export interface ProductFormValues {
  name: string;
  slug?: string;
  description?: string;
  category_id?: number;
  brand_id?: number;
  is_featured?: boolean;
  status?: string;
  meta_title?: string;
  meta_description?: string;
  keywords?: string;
  // Simple product fields
  sku?: string;
  price?: string | number;
  cost_price?: string | number;
  barcode?: string;
  // Variants
  variants?: VariantFormValues[];
}

export interface VariantFormValues {
  name: string;
  sku: string;
  price: string | number;
  cost_price?: string | number;
  barcode?: string;
  weight?: string | number;
  is_default?: boolean;
  // ─── Unit System (New) ─────────────────
  quantity?: string | number;
  unit?: UnitType | '';
  compare_at_price?: string | number;
  // ───────────────────────────────────────
}

// ── Validation ───────────────────────────────────────────────

export interface ValidationError {
  field: string;
  message: string;
}

/**
 * Validate product form values before building payload.
 * Returns an array of validation errors (empty = valid).
 */
export function validateProductForm(values: ProductFormValues): ValidationError[] {
  const errors: ValidationError[] = [];

  // Name is always required
  if (!values.name?.trim()) {
    errors.push({ field: 'name', message: 'Product name is required' });
  }

  const hasVariants =
    Array.isArray(values.variants) && values.variants.length > 0;

  if (hasVariants) {
    // Validate each variant
    values.variants!.forEach((v, i) => {
      if (!v.name?.trim()) {
        errors.push({
          field: `variants.${i}.name`,
          message: `Variant #${i + 1}: Name is required`,
        });
      }
      if (!v.sku?.trim()) {
        errors.push({
          field: `variants.${i}.sku`,
          message: `Variant #${i + 1}: SKU is required`,
        });
      }
      const price = Number(v.price);
      if (!v.price || isNaN(price) || price <= 0) {
        errors.push({
          field: `variants.${i}.price`,
          message: `Variant #${i + 1}: Price must be greater than 0`,
        });
      }

      // ─── Unit system validation ─────────────────────────────
      const quantity = Number(v.quantity);
      if (v.quantity !== undefined && v.quantity !== '' && !isNaN(quantity)) {
        if (quantity <= 0) {
          errors.push({
            field: `variants.${i}.quantity`,
            message: `Variant #${i + 1}: Quantity must be greater than 0`,
          });
        }
        // Integer check for count/packaging units
        if (v.unit && INTEGER_ONLY_UNITS.includes(v.unit as UnitType) && quantity % 1 !== 0) {
          errors.push({
            field: `variants.${i}.quantity`,
            message: `Variant #${i + 1}: Quantity must be a whole number for ${v.unit}`,
          });
        }
      }

      // Compare at price validation
      const comparePrice = Number(v.compare_at_price);
      if (v.compare_at_price && !isNaN(comparePrice) && comparePrice > 0) {
        if (!isNaN(price) && price > 0 && comparePrice < price) {
          errors.push({
            field: `variants.${i}.compare_at_price`,
            message: `Variant #${i + 1}: MRP must be ≥ selling price`,
          });
        }
      }
    });
  } else {
    // Simple product — require root-level sku and price
    if (!values.sku?.trim()) {
      errors.push({ field: 'sku', message: 'SKU is required for simple products' });
    }
    const price = Number(values.price);
    if (!values.price || isNaN(price) || price <= 0) {
      errors.push({ field: 'price', message: 'Price must be greater than 0' });
    }
  }

  return errors;
}

// ── Payload Builder ──────────────────────────────────────────

/**
 * Build a clean API payload from form values.
 * Conditionally includes root-level sku/price OR variants[].
 */
export function buildProductPayload(formValues: ProductFormValues): CreateProductRequest {
  const hasVariants =
    Array.isArray(formValues.variants) && formValues.variants.length > 0;

  // Only include fields that the backend's CreateProductDto accepts
  const payload: CreateProductRequest = {
    name: formValues.name.trim(),
    category_id: formValues.category_id || undefined,
    description: formValues.description?.trim() || undefined,
    is_featured: formValues.is_featured || undefined,
    meta_title: formValues.meta_title?.trim() || undefined,
    meta_description: formValues.meta_description?.trim() || undefined,
    keywords: formValues.keywords?.trim() || undefined,
  };

  if (hasVariants) {
    // Variant product — do NOT send root-level sku/price
    payload.variants = formValues.variants!.map((v) => {
      const variant: CreateVariantRequest = {
        name: v.name.trim(),
        sku: v.sku.trim(),
        price: Number(v.price),
        cost_price: v.cost_price ? Number(v.cost_price) : undefined,
        barcode: v.barcode?.trim() || undefined,
        weight: v.weight ? Number(v.weight) : undefined,
        is_default: v.is_default || undefined,
      };

      // ─── Unit system fields ─────────────────────────────
      const qty = Number(v.quantity);
      if (v.quantity !== undefined && v.quantity !== '' && !isNaN(qty) && qty > 0) {
        variant.quantity = qty;
      }
      if (v.unit) {
        variant.unit = v.unit as UnitType;
      }
      const cmp = Number(v.compare_at_price);
      if (v.compare_at_price && !isNaN(cmp) && cmp > 0) {
        variant.compare_at_price = cmp;
      }

      return variant;
    });
  } else {
    // Simple product — include root-level sku/price
    payload.sku = formValues.sku?.trim();
    payload.price = Number(formValues.price);
    if (formValues.cost_price) {
      payload.cost_price = Number(formValues.cost_price);
    }
  }

  return removeUndefined(payload);
}

// ── Utility ──────────────────────────────────────────────────

/**
 * Recursively remove undefined, null, empty string, and NaN values from an object.
 * Works with any object shape including TypeScript interfaces.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function removeUndefined<T>(obj: T): T {
  if (typeof obj !== 'object' || obj === null) return obj;

  const cleaned: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
    if (value === undefined || value === null) continue;
    if (typeof value === 'string' && value === '') continue;
    if (typeof value === 'number' && isNaN(value)) continue;

    if (Array.isArray(value)) {
      cleaned[key] = value.map((item) =>
        typeof item === 'object' && item !== null
          ? removeUndefined(item)
          : item,
      );
    } else if (typeof value === 'object') {
      cleaned[key] = removeUndefined(value);
    } else {
      cleaned[key] = value;
    }
  }

  return cleaned as T;
}
