/**
 * ============================================================
 * Home Page — Product grid + Featured Collections
 * ============================================================
 */

import { productApi } from '@/lib/api';
import { StorefrontShell } from '@/components/layouts/StorefrontShell';
import { ProductCard } from '@/modules/products/components/ProductCard';
import { FeaturedCollections } from '@/components/shared/FeaturedCollections';
import type { Product } from '@/types/product.types';

export default async function HomePage() {
  const data = await productApi.getAll();
  const products: Product[] = Array.isArray(data) ? data : (data.data || []);

  return (
    <StorefrontShell>
      <div className="max-w-7xl mx-auto px-3">
        {/* Featured Collections */}
        <FeaturedCollections />

        {/* Product Grid */}
        <div className="grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-2">
          {products.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </StorefrontShell>
  );
}
