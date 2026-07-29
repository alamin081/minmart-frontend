/**
 * Product Display API — Wrapper for all /product-display endpoints
 */
import apiClient from '@/lib/api/client';
import type {
  FieldDefinition,
  ProductTypeTemplate,
  ResolvedDisplayPayload,
  ProductRelatedProduct,
  ProductCustomAttribute,
  UpsertDisplayConfigRequest,
  CreateTemplateRequest,
  UpdateTemplateRequest,
  CreateCustomAttributeRequest,
  UpdateCustomAttributeRequest,
  ReorderSectionsRequest,
  AddRelatedProductRequest,
} from '../types/display.types';

const BASE = '/product-display';

export const productDisplayApi = {
  // ─── Field Definitions ────────────────────────────────────────
  async getFields(productType?: string): Promise<FieldDefinition[]> {
    const res = await apiClient.get(`${BASE}/fields`, {
      params: productType ? { product_type: productType } : {},
    });
    return res.data.data || res.data;
  },

  // ─── Templates ────────────────────────────────────────────────
  async getTemplates(): Promise<ProductTypeTemplate[]> {
    const res = await apiClient.get(`${BASE}/templates`);
    return res.data.data || res.data;
  },

  async createTemplate(data: CreateTemplateRequest): Promise<ProductTypeTemplate> {
    const res = await apiClient.post(`${BASE}/templates`, data);
    return res.data.data || res.data;
  },

  async updateTemplate(id: number, data: UpdateTemplateRequest): Promise<ProductTypeTemplate> {
    const res = await apiClient.patch(`${BASE}/templates/${id}`, data);
    return res.data.data || res.data;
  },

  async deleteTemplate(id: number) {
    const res = await apiClient.delete(`${BASE}/templates/${id}`);
    return res.data.data || res.data;
  },

  // ─── Per-Product Display Config ───────────────────────────────
  async getResolvedDisplay(productId: number, mode?: string): Promise<ResolvedDisplayPayload> {
    const res = await apiClient.get(`${BASE}/product/${productId}`, {
      params: mode ? { mode } : {},
    });
    return res.data.data || res.data;
  },

  async upsertConfig(productId: number, data: UpsertDisplayConfigRequest) {
    const res = await apiClient.put(`${BASE}/product/${productId}`, data);
    return res.data.data || res.data;
  },

  async resetConfig(productId: number) {
    const res = await apiClient.post(`${BASE}/product/${productId}/reset`);
    return res.data.data || res.data;
  },

  async reorderSections(productId: number, data: ReorderSectionsRequest) {
    const res = await apiClient.patch(`${BASE}/product/${productId}/sections/reorder`, data);
    return res.data.data || res.data;
  },

  // ─── Custom Attributes ────────────────────────────────────────
  async addCustomField(productId: number, data: CreateCustomAttributeRequest): Promise<ProductCustomAttribute> {
    const res = await apiClient.post(`${BASE}/product/${productId}/custom-fields`, data);
    return res.data.data || res.data;
  },

  async updateCustomField(productId: number, fieldId: number, data: UpdateCustomAttributeRequest): Promise<ProductCustomAttribute> {
    const res = await apiClient.patch(`${BASE}/product/${productId}/custom-fields/${fieldId}`, data);
    return res.data.data || res.data;
  },

  async deleteCustomField(productId: number, fieldId: number) {
    const res = await apiClient.delete(`${BASE}/product/${productId}/custom-fields/${fieldId}`);
    return res.data.data || res.data;
  },

  // ─── Related Products ─────────────────────────────────────────
  async getRelatedProducts(productId: number): Promise<ProductRelatedProduct[]> {
    const res = await apiClient.get(`${BASE}/product/${productId}/related`);
    return res.data.data || res.data;
  },

  async addRelatedProduct(productId: number, data: AddRelatedProductRequest): Promise<ProductRelatedProduct> {
    const res = await apiClient.post(`${BASE}/product/${productId}/related`, data);
    return res.data.data || res.data;
  },

  async removeRelatedProduct(productId: number, relatedId: number) {
    const res = await apiClient.delete(`${BASE}/product/${productId}/related/${relatedId}`);
    return res.data.data || res.data;
  },

  // ─── Preview ──────────────────────────────────────────────────
  async getPreview(productId: number): Promise<ResolvedDisplayPayload> {
    const res = await apiClient.get(`${BASE}/product/${productId}/preview`);
    return res.data.data || res.data;
  },
};
