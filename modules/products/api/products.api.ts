/**
 * Products Module API — delegates to centralized lib/api
 * This file re-exports from the API brain for module-level use.
 */

export { productApi } from '@/lib/api';
export type { Product, ProductImage, CreateProductRequest } from '@/types/product.types';
export type { PaginatedResponse, PaginationQuery as ProductFilters } from '@/types/api.types';
