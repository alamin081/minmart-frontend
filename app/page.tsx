/**
 * ============================================================
 * Home Page — Product grid (Server Component)
 * ============================================================
 */

import { productApi } from '@/lib/api';
import { StorefrontShell } from '@/components/layouts/StorefrontShell';
import { ProductCard } from '@/modules/products/components/ProductCard';
import type { Product } from '@/types/product.types';

export default async function HomePage() {
  const data = await productApi.getAll();
  const products: Product[] = Array.isArray(data) ? data : (data.data || []);

  return (
    <StorefrontShell>
      <div className="p-3 grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-2 max-w-7xl mx-auto">
        {products.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </StorefrontShell>
  );
}
