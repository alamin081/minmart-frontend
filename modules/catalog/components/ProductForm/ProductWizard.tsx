/**
 * ProductWizard — 4-step product creation/edit wizard
 * Step 1: Basic Info → Step 2: Variants (required) → Step 3: Images → Step 4: SEO
 * localStorage persistence on each step change
 */
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Check, ChevronLeft, ChevronRight, Save, Loader2, AlertCircle } from 'lucide-react';
import { BasicInfoStep, type BasicInfoValues } from './BasicInfoStep';
import { VariantsStep } from './VariantsStep';
import { ImagesStep, type ImageItem } from './ImagesStep';
import { SeoStep, type SeoValues } from './SeoStep';
import { type VariantFormValues, EMPTY_VARIANT } from './VariantForm';
import { useCreateProduct, useUpdateProduct } from '@/modules/catalog/hooks/useProducts';
import { useUploadImage, getProductImageSrc } from '@/modules/catalog/hooks/useProductImages';
import { useUpdateTags } from '@/modules/catalog/hooks/useProductTags';
import { UNIT_LABELS, type UnitType, type Product, type CreateProductRequest } from '@/types/product.types';
import { generateSlug } from '@/lib/validations/product.schema';
import { tagApi } from '@/lib/api/tag.api';
import { productImageApi } from '@/modules/catalog/api/productImage.api';
import { getApiValidationErrors } from '@/lib/utils/error';
import toast from 'react-hot-toast';

// ── Types ──────────────────────────────────────────────

interface WizardData {
  basicInfo: BasicInfoValues;
  variants: VariantFormValues[];
  images: ImageItem[];
  seo: SeoValues;
}

const STORAGE_KEY = 'minmart_product_wizard';

const DEFAULT_BASIC_INFO: BasicInfoValues = {
  name: '', slug: '', description: '',
  category_id: undefined, brand_id: undefined,
  status: 'DRAFT', is_featured: false, tags: [],
  // Highlights
  product_type: '', model_name: '', fragrance: '', item_form: '',
  key_features: '', packaging_type: '', material_type_free: '',
  ingredients: '', usage_instruction: '', is_hypoallergenic: false,
  // Bangladesh & Specs
  bsti_approved: false, halal_certified: false,
  vat_applicable: false, made_in_bangladesh: false,
  country_of_origin: 'Bangladesh', shelf_life: '',
};

const DEFAULT_SEO: SeoValues = {
  meta_title: '', meta_description: '', keywords: '',
  // Manufacturer
  manufacturer_name: '', manufacturer_address: '',
  // Seller & Legal
  seller_name: '', seller_address: '', seller_license_no: '',
  customer_care_details: '', disclaimer: '',
};

// ── Steps Config ───────────────────────────────────────

const STEPS = [
  { id: 1, title: 'Basic Info', description: 'Product details' },
  { id: 2, title: 'Variants', description: 'Pricing & sizes' },
  { id: 3, title: 'Images', description: 'Upload photos' },
  { id: 4, title: 'SEO', description: 'Search optimization' },
];

interface ProductWizardProps {
  product?: Product | null;
  /** Where to redirect after successful save. Defaults to admin products list. */
  redirectPath?: string;
}

export function ProductWizard({ product, redirectPath }: ProductWizardProps) {
  const router = useRouter();
  const successRedirect = redirectPath || '/dashboard/admin/products';
  const isEdit = !!product;

  const createMut = useCreateProduct();
  const updateMut = useUpdateProduct();

  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // ── Form Data ──────────────────────────────────────

  const [basicInfo, setBasicInfo] = useState<BasicInfoValues>(DEFAULT_BASIC_INFO);
  const [variants, setVariants] = useState<VariantFormValues[]>([]);
  const [images, setImages] = useState<ImageItem[]>([]);
  const [seo, setSeo] = useState<SeoValues>(DEFAULT_SEO);

  // ── Load from product (edit mode) ──────────────────

  useEffect(() => {
    if (product) {
      setBasicInfo({
        name: product.name || '',
        slug: product.slug || '',
        description: product.description || '',
        category_id: product.category?.id || product.category_id || undefined,
        brand_id: product.brand?.id || product.brand_id || undefined,
        status: product.status || 'DRAFT',
        is_featured: product.is_featured || false,
        tags: product.tags?.map((t: any) => t.tag || t) || [],
        // Highlights
        product_type: product.product_type || '',
        model_name: product.model_name || '',
        fragrance: product.fragrance || '',
        item_form: product.item_form || '',
        key_features: product.key_features || '',
        packaging_type: product.packaging_type || '',
        material_type_free: product.material_type_free || '',
        ingredients: product.ingredients || '',
        usage_instruction: product.usage_instruction || '',
        is_hypoallergenic: product.is_hypoallergenic || false,
        // Bangladesh & Specs
        bsti_approved: product.bsti_approved || false,
        halal_certified: product.halal_certified || false,
        vat_applicable: product.vat_applicable || false,
        made_in_bangladesh: product.made_in_bangladesh || false,
        country_of_origin: product.country_of_origin || 'Bangladesh',
        shelf_life: product.shelf_life || '',
      });

      if (product.variants && product.variants.length > 0) {
        setVariants(product.variants.map((v) => ({
          id: v.id, // preserve DB id for update
          name: v.name || '',
          sku: v.sku || '',
          barcode: v.barcode || '',
          price: v.price ? String(v.price) : '',
          compare_at_price: v.compare_at_price != null ? String(Number(v.compare_at_price)) : '',
          cost_price: v.cost_price ? String(v.cost_price) : '',
          quantity: v.quantity != null ? String(v.quantity) : '',
          unit: (v.unit || '') as string,
          is_active: v.is_active !== false,
        })));
      }

      setSeo({
        meta_title: product.meta_title || '',
        meta_description: product.meta_description || '',
        keywords: product.keywords || '',
        manufacturer_name: product.manufacturer_name || '',
        manufacturer_address: product.manufacturer_address || '',
        seller_name: product.seller_name || '',
        seller_address: product.seller_address || '',
        seller_license_no: product.seller_license_no || '',
        customer_care_details: product.customer_care_details || '',
        disclaimer: product.disclaimer || '',
      });

      if (product.images && product.images.length > 0) {
        setImages(product.images.map((img) => ({
          id: String(img.id),
          preview: getProductImageSrc(img),
          sort_order: img.sort_order,
        })));
      }
    }
  }, [product]);

  // ── Load from localStorage (create mode) ───────────

  useEffect(() => {
    if (!isEdit) {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const data: WizardData & { currentStep?: number } = JSON.parse(saved);
          if (data.basicInfo) setBasicInfo(data.basicInfo);
          if (data.variants) setVariants(data.variants);
          if (data.seo) setSeo(data.seo);
          if (data.currentStep) setStep(data.currentStep);
        }
      } catch {}
    }
  }, [isEdit]);

  // ── Save to localStorage on change ─────────────────

  const saveToStorage = useCallback(() => {
    if (!isEdit) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          basicInfo, variants, seo, currentStep: step,
        }));
      } catch {}
    }
  }, [isEdit, basicInfo, variants, seo, step]);

  useEffect(() => { saveToStorage(); }, [saveToStorage]);

  const clearStorage = () => {
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
  };

  // ── Validation ─────────────────────────────────────

  const validateStep = (s: number): Record<string, string> => {
    const errs: Record<string, string> = {};

    if (s === 1) {
      if (!basicInfo.name || basicInfo.name.trim().length < 2) errs.name = 'Product name must be at least 2 characters';
      if (!basicInfo.category_id) errs.category_id = 'Category is required';
    }

    if (s === 2) {
      if (variants.length === 0) errs.variants = 'At least one variant is required';
      variants.forEach((v, i) => {
        if (!v.sku?.trim()) errs[`variants.${i}.sku`] = `Variant #${i + 1}: SKU is required`;
        const price = Number(v.price);
        if (!v.price || isNaN(price) || price <= 0) errs[`variants.${i}.price`] = `Variant #${i + 1}: Price must be > 0`;
        const compare = Number(v.compare_at_price);
        if (v.compare_at_price && !isNaN(compare) && compare > 0 && compare < price) {
          errs[`variants.${i}.compare_at_price`] = `Variant #${i + 1}: MRP must be ≥ selling price`;
        }
      });
    }

    return errs;
  };

  // ── Navigation ─────────────────────────────────────

  const canGoNext = () => {
    const errs = validateStep(step);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return false;
    }
    setErrors({});
    return true;
  };

  const goNext = () => {
    if (canGoNext() && step < 4) setStep(step + 1);
  };

  const goPrev = () => {
    if (step > 1) { setStep(step - 1); setErrors({}); }
  };

  const goToStep = (s: number) => {
    // Can only go backward freely, forward requires validation
    if (s < step) {
      setStep(s);
      setErrors({});
    } else if (s > step) {
      // Validate all steps up to target
      for (let i = step; i < s; i++) {
        const errs = validateStep(i);
        if (Object.keys(errs).length > 0) {
          setStep(i);
          setErrors(errs);
          return;
        }
      }
      setStep(s);
      setErrors({});
    }
  };

  // ── Build Payload ──────────────────────────────────

  const buildPayload = (): CreateProductRequest => {
    const payload: CreateProductRequest = {
      name: basicInfo.name.trim(),
      description: basicInfo.description?.trim() || undefined,
      category_id: basicInfo.category_id || undefined,
      brand_id: basicInfo.brand_id || undefined,
      is_featured: basicInfo.is_featured || undefined,
      meta_title: seo.meta_title?.trim() || undefined,
      meta_description: seo.meta_description?.trim() || undefined,
      keywords: seo.keywords?.trim() || undefined,
      // Highlights — normalize custom product_type to slug format
      product_type: (() => {
        const raw = basicInfo.product_type?.trim();
        if (!raw) return undefined;
        // Canonical types (food, beverage, etc.) are already normalized
        const CANONICAL = new Set(['food', 'beverage', 'electronics', 'cosmetics', 'medicine', 'fashion', 'baby', 'cleaning']);
        if (CANONICAL.has(raw)) return raw;
        // Custom types: normalize to slug format
        return raw.toLowerCase().replace(/[^a-z0-9\s_-]/g, '').replace(/[\s-]+/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '').slice(0, 100) || undefined;
      })(),
      model_name: basicInfo.model_name?.trim() || undefined,
      fragrance: basicInfo.fragrance?.trim() || undefined,
      item_form: basicInfo.item_form || undefined,
      key_features: basicInfo.key_features?.trim() || undefined,
      packaging_type: basicInfo.packaging_type || undefined,
      material_type_free: basicInfo.material_type_free?.trim() || undefined,
      ingredients: basicInfo.ingredients?.trim() || undefined,
      usage_instruction: basicInfo.usage_instruction?.trim() || undefined,
      is_hypoallergenic: basicInfo.is_hypoallergenic || undefined,
      // Specifications
      country_of_origin: basicInfo.country_of_origin?.trim() || undefined,
      shelf_life: basicInfo.shelf_life?.trim() || undefined,
      // Manufacturer
      manufacturer_name: seo.manufacturer_name?.trim() || undefined,
      manufacturer_address: seo.manufacturer_address?.trim() || undefined,
      // Seller & Legal
      seller_name: seo.seller_name?.trim() || undefined,
      seller_address: seo.seller_address?.trim() || undefined,
      seller_license_no: seo.seller_license_no?.trim() || undefined,
      customer_care_details: seo.customer_care_details?.trim() || undefined,
      disclaimer: seo.disclaimer?.trim() || undefined,
      // Bangladesh Compliance
      bsti_approved: basicInfo.bsti_approved || undefined,
      halal_certified: basicInfo.halal_certified || undefined,
      vat_applicable: basicInfo.vat_applicable || undefined,
      made_in_bangladesh: basicInfo.made_in_bangladesh || undefined,
      variants: variants.map((v) => {
        const variant: any = {
          name: v.name?.trim() || (v.quantity && v.unit ? `${v.quantity} ${UNIT_LABELS[v.unit as UnitType] || v.unit}` : 'Standard'),
          sku: v.sku.trim(),
          price: parseFloat(v.price) || 0,
          is_active: v.is_active,
        };
        // Preserve variant id for existing variants (enables update vs create)
        if (v.id) variant.id = v.id;
        if (v.barcode?.trim()) variant.barcode = v.barcode.trim();
        if (v.cost_price && parseFloat(v.cost_price) > 0) {
          variant.cost_price = parseFloat(v.cost_price);
        }
        if (v.compare_at_price && parseFloat(v.compare_at_price) > 0) {
          variant.compare_at_price = parseFloat(v.compare_at_price);
        }
        if (v.quantity && parseFloat(v.quantity) > 0) {
          variant.quantity = parseFloat(v.quantity);
        }
        if (v.unit) {
          variant.unit = v.unit.toLowerCase();
        }
        return variant;
      }),
    };
    return payload;
  };

  // ── Submit ─────────────────────────────────────────

  const handleSubmit = async (asDraft = false) => {
    // Validate steps 1 & 2
    for (let s = 1; s <= 2; s++) {
      const errs = validateStep(s);
      if (Object.keys(errs).length > 0) {
        setStep(s);
        setErrors(errs);
        return;
      }
    }

    const payload = buildPayload();

    // Track sub-operation failures
    const imageErrors: string[] = [];

    try {
      let productId: number;

      if (isEdit && product) {
        productId = product.id;
        await updateMut.mutateAsync({ id: product.id, data: payload });

        // Update tags
        try {
          await tagApi.replaceTags(productId, basicInfo.tags);
        } catch (e) {
          console.error('Failed to update tags', e);
        }

        // Update images
        // 1. Delete removed images
        const currentImageIds = new Set(images.map(img => img.id).filter(id => id && !id.startsWith('temp-')));
        const deletedImages = product.images?.filter(img => !currentImageIds.has(String(img.id))) || [];
        for (const img of deletedImages) {
          try {
            await productImageApi.delete(img.id);
          } catch (e) {
            console.error('Failed to delete image', img.id, e);
            imageErrors.push(`Failed to delete image #${img.id}`);
          }
        }

        // 2. Upload new images
        let primaryUploadedId: number | null = null;
        for (let i = 0; i < images.length; i++) {
          const img = images[i];
          if (img.file) {
            try {
              const uploaded = await productImageApi.upload(productId, img.file);
              if (i === 0 && uploaded?.id) {
                primaryUploadedId = uploaded.id;
              }
            } catch (e) {
              console.error('Failed to upload image', e);
              imageErrors.push(`Failed to upload "${img.file.name}"`);
            }
          }
        }

        // 3. Update primary image selection
        const firstImage = images[0];
        if (firstImage) {
          try {
            if (!firstImage.file && firstImage.id) {
              await productImageApi.setPrimary(Number(firstImage.id));
            } else if (primaryUploadedId) {
              await productImageApi.setPrimary(primaryUploadedId);
            }
          } catch (e) {
            console.error('Failed to set primary image', e);
            imageErrors.push('Failed to set primary image');
          }
        }

        // ── Show accurate toast based on sub-operation results ──
        if (imageErrors.length > 0) {
          toast.error(
            `Product saved but ${imageErrors.length} image operation(s) failed. Please retry.`,
            { duration: 6000 },
          );
          // Stay on edit page so user can retry image operations
          return;
        }

        toast.success('Product updated successfully');

      } else {
        const created = await createMut.mutateAsync(payload);
        if (!created?.id) {
          throw new Error('Failed to create product - no ID returned');
        }
        productId = created.id;

        // Save tags
        if (basicInfo.tags.length > 0) {
          try {
            await tagApi.replaceTags(productId, basicInfo.tags);
          } catch (e) {
            console.error('Failed to save tags', e);
          }
        }

        // Upload images
        if (images.length > 0) {
          let primaryUploadedId: number | null = null;
          for (let i = 0; i < images.length; i++) {
            const img = images[i];
            if (img.file) {
              try {
                const uploaded = await productImageApi.upload(productId, img.file);
                if (i === 0 && uploaded?.id) {
                  primaryUploadedId = uploaded.id;
                }
              } catch (e) {
                console.error('Failed to upload image', e);
                imageErrors.push(`Failed to upload "${img.file.name}"`);
              }
            }
          }

          if (primaryUploadedId) {
            try {
              await productImageApi.setPrimary(primaryUploadedId);
            } catch (e) {
              console.error('Failed to set primary image', e);
              imageErrors.push('Failed to set primary image');
            }
          }
        }

        // Show toast for create mode
        if (imageErrors.length > 0) {
          toast.error(
            `Product created but ${imageErrors.length} image(s) failed to upload.`,
            { duration: 6000 },
          );
        } else {
          toast.success('Product created successfully');
        }
      }

      clearStorage();
      router.push(successRedirect);
    } catch (err: any) {
      const apiErrors = getApiValidationErrors(err);
      if (apiErrors.length > 0) {
        const fieldErrors: Record<string, string> = {};
        apiErrors.forEach((msg) => {
          const match = msg.match(/variants\.(\d+)\.(\w+)/);
          if (match) {
            const [_, indexStr, fieldName] = match;
            fieldErrors[`variants.${indexStr}.${fieldName}`] = msg;
          } else if (msg.includes('SKU')) {
            const skuMatch = msg.match(/SKU "([^"]+)"/);
            if (skuMatch) {
              const duplicateSku = skuMatch[1];
              const idx = variants.findIndex(v => v.sku.toLowerCase() === duplicateSku.toLowerCase());
              if (idx !== -1) {
                fieldErrors[`variants.${idx}.sku`] = msg;
              }
            } else {
              fieldErrors.variants = msg;
            }
          } else if (msg.includes('category_id') || msg.includes('category')) {
            fieldErrors.category_id = msg;
          } else if (msg.includes('name')) {
            fieldErrors.name = msg;
          } else {
            fieldErrors.general = msg;
          }
        });
        setErrors(fieldErrors);

        // Switch to the step containing the first error
        const firstErrorKey = Object.keys(fieldErrors)[0];
        if (firstErrorKey.startsWith('variants')) {
          setStep(2);
        } else if (firstErrorKey === 'category_id' || firstErrorKey === 'name') {
          setStep(1);
        }
      }
    }
  };

  const isSubmitting = createMut.isPending || updateMut.isPending;

  // ── Render ─────────────────────────────────────────

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Step Indicator */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center justify-between">
          {STEPS.map((s, idx) => (
            <div key={s.id} className="flex items-center flex-1">
              <button
                type="button"
                onClick={() => goToStep(s.id)}
                className="flex items-center gap-3 group"
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                  step === s.id
                    ? 'bg-violet-600 text-white shadow-lg shadow-violet-200'
                    : step > s.id
                      ? 'bg-emerald-500 text-white'
                      : 'bg-gray-100 text-gray-400 group-hover:bg-gray-200'
                }`}>
                  {step > s.id ? <Check size={16} /> : s.id}
                </div>
                <div className="hidden sm:block">
                  <p className={`text-sm font-bold ${step >= s.id ? 'text-gray-800' : 'text-gray-400'}`}>
                    {s.title}
                    {s.id === 2 && <span className="text-red-500 ml-0.5">*</span>}
                  </p>
                  <p className="text-xs text-gray-400">{s.description}</p>
                </div>
              </button>
              {idx < STEPS.length - 1 && (
                <div className={`flex-1 h-0.5 mx-4 rounded-full transition-colors ${
                  step > s.id ? 'bg-emerald-300' : 'bg-gray-100'
                }`} />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Validation Errors Banner */}
      {Object.keys(errors).length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start gap-3">
          <AlertCircle className="text-red-500 mt-0.5 shrink-0" size={18} />
          <div>
            <p className="text-sm font-semibold text-red-800">Please fix the following errors:</p>
            <ul className="mt-1 space-y-0.5">
              {Object.values(errors).map((err, i) => (
                <li key={i} className="text-xs text-red-600">• {err}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Step Content */}
      <div>
        {step === 1 && (
          <BasicInfoStep values={basicInfo} onChange={setBasicInfo} errors={errors} />
        )}
        {step === 2 && (
          <VariantsStep
            variants={variants}
            productName={basicInfo.name}
            onChange={setVariants}
            errors={errors}
          />
        )}
        {step === 3 && (
          <ImagesStep images={images} onChange={setImages} />
        )}
        {step === 4 && (
          <SeoStep
            values={seo}
            productName={basicInfo.name}
            slug={basicInfo.slug}
            onChange={setSeo}
          />
        )}
      </div>

      {/* Navigation Footer */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {step > 1 && (
              <button
                type="button"
                onClick={goPrev}
                className="flex items-center gap-1.5 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
              >
                <ChevronLeft size={16} />
                Back
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Save as Draft */}
            <button
              type="button"
              onClick={() => handleSubmit(true)}
              disabled={isSubmitting}
              className="flex items-center gap-1.5 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              <Save size={14} />
              Save as Draft
            </button>

            {step < 4 ? (
              <button
                type="button"
                onClick={goNext}
                className="flex items-center gap-1.5 px-6 py-2.5 bg-violet-600 text-white rounded-xl text-sm font-bold hover:bg-violet-700 transition-colors shadow-sm"
              >
                Next
                <ChevronRight size={16} />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleSubmit(false)}
                disabled={isSubmitting}
                className="flex items-center gap-1.5 px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-emerald-500 text-white rounded-xl text-sm font-bold hover:from-emerald-700 hover:to-emerald-600 transition-all shadow-lg shadow-emerald-200 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <><Loader2 size={14} className="animate-spin" /> Saving...</>
                ) : (
                  <><Check size={14} /> {isEdit ? 'Update Product' : 'Create Product'}</>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
