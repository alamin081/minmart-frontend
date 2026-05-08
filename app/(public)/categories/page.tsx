import { categoryApi } from '@/lib/api';
import Link from 'next/link';
import { ROUTES } from '@/config/routes';

export default async function CategoriesPage() {
  let categories: any[] = [];
  try {
    categories = await categoryApi.getAll();
  } catch {
    categories = [];
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Categories</h1>
      {categories.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <Link key={cat.id} href={ROUTES.CATEGORY_DETAIL(cat.slug)}>
              <div className="bg-white rounded-xl shadow-sm border p-6 hover:shadow-md transition-shadow cursor-pointer text-center">
                <h3 className="text-lg font-semibold text-gray-800">{cat.name}</h3>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <p className="text-gray-500">No categories available.</p>
      )}
    </div>
  );
}
