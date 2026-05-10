import { productApi } from '@/lib/api';
import { notFound } from 'next/navigation';

interface ProductDetailsPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductDetailsPage({ params }: ProductDetailsPageProps) {
  const { id } = await params;
  const product = await productApi.getById(Number(id));

  if (!product) {
    notFound();
  }

  const imageBase64 =
    product.images && product.images.length > 0 && (product.images[0] as any).image_data
      ? `data:image/png;base64,${Buffer.from(
          (product.images[0] as any).image_data.data
        ).toString('base64')}`
      : '/placeholder.png';

  return (
    <div className="p-10 max-w-6xl mx-auto flex flex-col md:flex-row gap-10">
      <div className="flex-1">
        <img
          src={imageBase64}
          alt={product.name}
          className="w-full rounded-lg shadow-lg object-cover max-h-[500px]"
        />
      </div>

      <div className="flex-1 space-y-4">
        <h1 className="text-4xl font-bold text-gray-800">{product.name}</h1>
        <p className="text-gray-600 text-lg">{product.description}</p>

        <div className="flex items-center gap-4">
          <span className="text-3xl font-bold text-green-600">
            ৳{product.discount_price}
          </span>
          <span className="text-xl text-gray-400 line-through">
            ৳{product.price}
          </span>
        </div>

        <div className="pt-6">
          <button className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors">
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
