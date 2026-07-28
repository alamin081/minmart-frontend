/**
 * Product Display Hooks — Barrel export
 */
export { useProductDisplayConfig } from './useProductDisplayConfig';
export { useFieldRegistry } from './useFieldRegistry';
export { useDisplayTemplates, useCreateTemplate, useUpdateTemplate, useDeleteTemplate } from './useDisplayTemplates';
export {
  useUpsertDisplayConfig,
  useResetDisplayConfig,
  useReorderSections,
  useAddCustomField,
  useUpdateCustomField,
  useDeleteCustomField,
} from './useDisplayMutations';
export { useRelatedProducts, useAddRelatedProduct, useRemoveRelatedProduct } from './useRelatedProducts';
