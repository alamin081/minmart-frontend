import { productApi } from '@/lib/api';
import { ProductCard } from '@/modules/products/components/ProductCard';
import type { Product } from '@/types/product.types';

export default async function ProductsPage() {
  const data = await productApi.getAll();
  const products: Product[] = Array.isArray(data) ? data : (data.data || []);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">All Products</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {products.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
