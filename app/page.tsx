import { productApi } from '@/lib/api';
import { ProductCard } from '@/modules/products/components/ProductCard';

export default async function HomePage() {
  const data = await productApi.getAll();
  const products = Array.isArray(data) ? data : data.data;

  return (
    <div className="p-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
      {products.map(product => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
