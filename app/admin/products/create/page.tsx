import { ProductForm } from '@/modules/admin/components/ProductForm';

export default function AdminAddProductPage() {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Add New Product</h1>
        <p className="text-gray-500">Fill in the details to list a new item in the store.</p>
      </div>
      <ProductForm />
    </div>
  );
}
