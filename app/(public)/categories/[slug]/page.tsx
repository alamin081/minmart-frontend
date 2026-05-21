import { categoryApi, productApi } from '@/lib/api';
import { ProductCard } from '@/modules/products/components/ProductCard';
import Link from 'next/link';

interface CategoryDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default async function CategoryDetailPage({ params }: CategoryDetailPageProps) {
  const { slug } = await params;

  // 1. Fetch all categories to find the one matching the current slug
  let category: any = null;
  try {
    const categories = await categoryApi.getAll();
    const list = Array.isArray(categories) ? categories : (categories.data || []);
    category = list.find((c: any) => c.slug === slug);
  } catch (err) {
    console.error('Error fetching categories:', err);
  }

  // 2. Fetch products for that category using category_id filter
  let products: any[] = [];
  if (category) {
    try {
      const res = await productApi.getAll({ category_id: category.id });
      products = Array.isArray(res) ? res : (res.data || []);
    } catch (err) {
      console.error('Error fetching products for category:', err);
      products = [];
    }
  }

  const categoryName = category ? category.name : slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

  return (
    <div className="p-6 max-w-7xl mx-auto mt-6">
      <div className="flex flex-col gap-2 mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">{categoryName}</h1>
        {category?.description && (
          <p className="text-sm text-gray-500 max-w-2xl">{category.description}</p>
        )}
      </div>

      {!category ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="text-5xl mb-4">🔍</div>
          <h2 className="text-xl font-bold text-gray-800">Category Not Found</h2>
          <p className="text-sm text-gray-400 mt-2">The category you are looking for does not exist or may have been removed.</p>
          <Link href="/" className="mt-6 inline-block px-6 py-2.5 bg-pink-500 hover:bg-pink-600 text-white rounded-full text-xs font-bold transition-all shadow-md shadow-pink-100">
            Back to Home
          </Link>
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-2">
          {products.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="text-5xl mb-4">📦</div>
          <h2 className="text-xl font-bold text-gray-800">No products found</h2>
          <p className="text-sm text-gray-400 mt-2">There are currently no products in the "{categoryName}" category.</p>
          <Link href="/" className="mt-6 inline-block px-6 py-2.5 bg-pink-500 hover:bg-pink-600 text-white rounded-full text-xs font-bold transition-all shadow-md shadow-pink-100">
            Back to Home
          </Link>
        </div>
      )}
    </div>
  );
}
