/**
 * Products Module API — delegates to centralized lib/api
 * This file re-exports from the API brain for module-level use.
 */

export { productApi, type Product, type ProductImage, type ProductFilters, type CreateProductRequest, type PaginatedResponse } from '@/lib/api';
