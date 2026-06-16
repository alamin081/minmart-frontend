/**
 * Product Zod Validation Schemas
 * ============================================================
 * Centralized validation for product creation wizard.
 * Covers: Basic Info, Variants, SEO, and full product schema.
 */

import { z } from 'zod';
import { UnitType, INTEGER_ONLY_UNITS, ALLOWED_TAGS } from '@/types/product.types';

// ── Unit type enum for Zod ───────────────────────────────

const unitTypeValues = Object.values(UnitType) as [string, ...string[]];

// ── Helper: integer-only units check ─────────────────────

function isIntegerOnlyUnit(unit: string): boolean {
  return INTEGER_ONLY_UNITS.includes(unit as UnitType);
}

// ── Variant Schema ───────────────────────────────────────

export const variantSchema = z.object({
  name: z.string().optional().default(''),
  sku: z.string().min(1, 'SKU is required'),
  barcode: z.string().optional().default(''),
  price: z
    .number({ error: 'Price is required' })
    .positive('Price must be greater than 0'),
  compare_at_price: z.number().positive().optional().nullable(),
  discount_price: z.number().positive().optional().nullable(),
  cost_price: z.number().min(0).optional().nullable(),
  quantity: z.number().positive('Quantity must be greater than 0').optional().nullable(),
  unit: z.enum(unitTypeValues).optional().nullable(),
  is_default: z.boolean().optional().default(false),
  is_active: z.boolean().optional().default(true),
  sort_order: z.number().optional(),
}).superRefine((data, ctx) => {
  // compare_at_price must be >= price
  if (
    data.compare_at_price != null &&
    data.price != null &&
    data.compare_at_price < data.price
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'MRP must be ≥ selling price',
      path: ['compare_at_price'],
    });
  }

  // discount_price must be < price
  if (
    data.discount_price != null &&
    data.price != null &&
    data.discount_price >= data.price
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Discount price must be less than selling price',
      path: ['discount_price'],
    });
  }

  // Integer-only check for count/packaging units
  if (
    data.unit &&
    isIntegerOnlyUnit(data.unit) &&
    data.quantity != null &&
    data.quantity % 1 !== 0
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: `Quantity must be a whole number for ${data.unit}`,
      path: ['quantity'],
    });
  }
});

export type VariantFormData = z.infer<typeof variantSchema>;

// ── Basic Info Schema ────────────────────────────────────

export const basicInfoSchema = z.object({
  name: z.string().min(2, 'Product name must be at least 2 characters'),
  slug: z.string().optional().default(''),
  description: z.string().optional().default(''),
  category_id: z.number({ error: 'Category is required' }).positive('Category is required'),
  brand_id: z.number().positive().optional().nullable(),
  status: z.enum(['ACTIVE', 'DRAFT', 'ARCHIVED']).default('DRAFT'),
  is_featured: z.boolean().default(false),
  tags: z.array(z.enum(ALLOWED_TAGS as [string, ...string[]])).default([]),
  // Highlights
  product_type: z.string().optional().default(''),
  model_name: z.string().optional().default(''),
  fragrance: z.string().optional().default(''),
  item_form: z.string().optional().default(''),
  key_features: z.string().optional().default(''),
  packaging_type: z.string().optional().default(''),
  material_type_free: z.string().optional().default(''),
  ingredients: z.string().optional().default(''),
  usage_instruction: z.string().optional().default(''),
  is_hypoallergenic: z.boolean().optional().default(false),
  // Bangladesh & Specs
  bsti_approved: z.boolean().optional().default(false),
  halal_certified: z.boolean().optional().default(false),
  vat_applicable: z.boolean().optional().default(false),
  made_in_bangladesh: z.boolean().optional().default(false),
  country_of_origin: z.string().optional().default('Bangladesh'),
  shelf_life: z.string().optional().default(''),
});

export type BasicInfoFormData = z.infer<typeof basicInfoSchema>;

// ── SEO Schema ───────────────────────────────────────────

export const seoSchema = z.object({
  meta_title: z.string().max(60, 'Meta title must be 60 characters or less').optional().default(''),
  meta_description: z.string().max(160, 'Meta description must be 160 characters or less').optional().default(''),
  keywords: z.string().optional().default(''),
  // Manufacturer
  manufacturer_name: z.string().optional().default(''),
  manufacturer_address: z.string().optional().default(''),
  // Seller & Legal
  seller_name: z.string().optional().default(''),
  seller_address: z.string().optional().default(''),
  seller_license_no: z.string().optional().default(''),
  customer_care_details: z.string().optional().default(''),
  disclaimer: z.string().optional().default(''),
});

export type SeoFormData = z.infer<typeof seoSchema>;

// ── Full Create Product Schema ───────────────────────────

export const createProductSchema = z.object({
  // Basic Info
  name: z.string().min(2, 'Product name must be at least 2 characters'),
  slug: z.string().optional(),
  description: z.string().optional(),
  category_id: z.number().positive('Category is required'),
  brand_id: z.number().positive().optional().nullable(),
  status: z.enum(['ACTIVE', 'DRAFT', 'ARCHIVED']).default('DRAFT'),
  is_featured: z.boolean().default(false),
  // Variants — at least 1 required
  variants: z.array(variantSchema).min(1, 'At least one variant is required'),
  // SEO
  meta_title: z.string().max(60).optional(),
  meta_description: z.string().max(160).optional(),
  keywords: z.string().optional(),
  // Tags
  tags: z.array(z.string()).optional(),
  // Highlights
  product_type: z.string().optional(),
  model_name: z.string().optional(),
  fragrance: z.string().optional(),
  item_form: z.string().optional(),
  key_features: z.string().optional(),
  packaging_type: z.string().optional(),
  material_type_free: z.string().optional(),
  ingredients: z.string().optional(),
  usage_instruction: z.string().optional(),
  is_hypoallergenic: z.boolean().optional(),
  // Specifications
  country_of_origin: z.string().optional(),
  shelf_life: z.string().optional(),
  // Manufacturer
  manufacturer_name: z.string().optional(),
  manufacturer_address: z.string().optional(),
  // Seller & Legal
  seller_name: z.string().optional(),
  seller_address: z.string().optional(),
  seller_license_no: z.string().optional(),
  customer_care_details: z.string().optional(),
  disclaimer: z.string().optional(),
  // Bangladesh Compliance
  bsti_approved: z.boolean().optional(),
  halal_certified: z.boolean().optional(),
  vat_applicable: z.boolean().optional(),
  made_in_bangladesh: z.boolean().optional(),
});

export type CreateProductFormData = z.infer<typeof createProductSchema>;

// ── Wizard Step Data (for localStorage persistence) ──────

export interface WizardStepData {
  basicInfo: BasicInfoFormData;
  variants: VariantFormData[];
  images: { file?: File; preview?: string; id?: number; sort_order: number }[];
  seo: SeoFormData;
  currentStep: number;
}

// ── Slug Generator ───────────────────────────────────────

export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

// ── SKU Generator ────────────────────────────────────────

export function generateSku(productName: string, quantity?: number, unit?: string): string {
  const prefix = productName
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 4);
  const suffix = quantity && unit ? `${quantity}${unit.toUpperCase()}` : '';
  const random = Math.random().toString(36).substring(2, 5).toUpperCase();
  return `${prefix}-${suffix || random}`;
}
