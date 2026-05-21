'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { productApi } from '@/lib/api/product.api';
import { inventoryApi } from '@/lib/api/inventory.api';
import { getProductImageSrc } from '@/modules/catalog/hooks';
import type { Product, Inventory } from '@/types/product.types';
import { getStockStatus, getAvailableStock, getDiscountPercent } from '@/types/product.types';
import { Star, ShoppingCart, Heart, ChevronRight, Minus, Plus, Share2, Shield, Truck, RotateCcw, Package } from 'lucide-react';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);

  const [product, setProduct] = useState<Product | null>(null);
  const [inventory, setInventory] = useState<Inventory[]>([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      setLoading(true);
      try {
        const [prod, inv] = await Promise.all([
          productApi.getById(id),
          inventoryApi.getByProduct(id).catch(() => []),
        ]);
        setProduct(prod);
        setInventory(Array.isArray(inv) ? inv : [inv]);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-10 animate-pulse">
        <div className="flex gap-10">
          <div className="w-1/2 aspect-square bg-gray-100 rounded-2xl" />
          <div className="w-1/2 space-y-4">
            <div className="h-4 bg-gray-100 rounded w-32" />
            <div className="h-8 bg-gray-100 rounded w-3/4" />
            <div className="h-4 bg-gray-100 rounded w-48" />
            <div className="h-10 bg-gray-100 rounded w-40" />
            <div className="h-20 bg-gray-100 rounded w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-32">
        <div className="text-6xl mb-4">😕</div>
        <h2 className="text-xl font-semibold text-gray-700">Product Not Found</h2>
        <Link href="/products" className="mt-4 inline-block px-5 py-2 bg-emerald-600 text-white rounded-lg text-sm">Back to Products</Link>
      </div>
    );
  }

  const stock = getStockStatus(inventory);
  const available = getAvailableStock(inventory);
  const discount = getDiscountPercent(Number(product.price), product.discount_price ? Number(product.discount_price) : undefined);
  const effectivePrice = Number(product.discount_price || product.price);
  const rating = Number(product.average_rating || 0);

  // Get current image
  const images = product.images || [];
  const currentImage = images[selectedImageIdx];
  const imageUrl = getProductImageSrc(currentImage);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <nav className="flex items-center gap-2 text-sm text-gray-500">
            <Link href="/" className="hover:text-emerald-600">Home</Link>
            <ChevronRight size={14} />
            <Link href="/products" className="hover:text-emerald-600">Products</Link>
            {product.category && (
              <>
                <ChevronRight size={14} />
                <Link href={`/products?category_id=${product.category.id}`} className="hover:text-emerald-600">{product.category.name}</Link>
              </>
            )}
            <ChevronRight size={14} />
            <span className="text-gray-800 font-medium truncate max-w-[200px]">{product.name}</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="flex flex-col lg:flex-row gap-10">
          {/* Image Gallery */}
          <div className="lg:w-1/2">
            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
              <div className="aspect-square flex items-center justify-center bg-gray-50">
                {imageUrl ? (
                  <img src={imageUrl} alt={product.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="text-8xl text-gray-200">📦</div>
                )}
              </div>
            </div>
            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-3 mt-4 overflow-x-auto pb-2">
                {images.map((img, i) => (
                  <button 
                    key={img.id} 
                    onClick={() => setSelectedImageIdx(i)}
                    className={`w-20 h-20 rounded-xl border-2 overflow-hidden flex-shrink-0 transition-all
                      ${i === selectedImageIdx ? 'border-emerald-500 ring-2 ring-emerald-100' : 'border-gray-100 hover:border-gray-300'}`}
                  >
                    <img 
                      src={getProductImageSrc(img)} 
                      alt="" 
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="lg:w-1/2">
            {/* Brand + Category */}
            <div className="flex items-center gap-3 mb-3">
              {product.brand && (
                <span className="text-xs font-semibold text-violet-600 bg-violet-50 px-2.5 py-1 rounded-full">{product.brand.name}</span>
              )}
              {product.category && (
                <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">{product.category.name}</span>
              )}
            </div>

            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">{product.name}</h1>

            {/* Rating */}
            <div className="flex items-center gap-3 mt-3">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} size={18} className={i <= Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'text-gray-200'} />
                ))}
              </div>
              <span className="text-sm text-gray-500">{rating.toFixed(1)} ({product.total_reviews} reviews)</span>
              <span className="text-xs text-gray-300">|</span>
              <span className="text-sm text-gray-500 font-mono uppercase">SKU: {product.sku}</span>
            </div>

            {/* Price */}
            <div className="mt-6 p-5 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold text-emerald-600">৳{Number(effectivePrice).toLocaleString()}</span>
                {discount > 0 && (
                  <>
                    <span className="text-lg text-gray-400 line-through">৳{Number(product.price).toLocaleString()}</span>
                    <span className="text-sm font-bold text-red-500 bg-red-50 px-2 py-0.5 rounded-full">{discount}% OFF</span>
                  </>
                )}
              </div>
            </div>

            {/* Stock Status */}
            <div className="mt-4 flex items-center gap-3">
              <div className={`w-2.5 h-2.5 rounded-full ${stock === 'IN_STOCK' ? 'bg-emerald-500' : stock === 'LOW_STOCK' ? 'bg-amber-500' : 'bg-red-500'}`} />
              <span className={`text-sm font-medium ${stock === 'IN_STOCK' ? 'text-emerald-600' : stock === 'LOW_STOCK' ? 'text-amber-600' : 'text-red-600'}`}>
                {stock === 'IN_STOCK' ? `In Stock (${available} available)` : stock === 'LOW_STOCK' ? `Low Stock (${available} left)` : 'Out of Stock'}
              </span>
            </div>

            {/* Description */}
            {product.description && (
              <div className="mt-6">
                <h3 className="text-sm font-semibold text-gray-800 mb-2">Description</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{product.description}</p>
              </div>
            )}

            {/* Quantity + Add to Cart */}
            <div className="mt-8 flex items-center gap-4">
              <div className="flex items-center bg-gray-100 rounded-xl overflow-hidden">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-11 h-11 flex items-center justify-center hover:bg-gray-200 transition-colors">
                  <Minus size={16} />
                </button>
                <span className="w-12 text-center text-sm font-semibold">{quantity}</span>
                <button onClick={() => setQuantity(Math.min(available, quantity + 1))} className="w-11 h-11 flex items-center justify-center hover:bg-gray-200 transition-colors">
                  <Plus size={16} />
                </button>
              </div>
              <button disabled={stock === 'OUT_OF_STOCK'}
                className="flex-1 flex items-center justify-center gap-2 h-11 bg-emerald-600 text-white rounded-xl font-semibold text-sm hover:bg-emerald-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors">
                <ShoppingCart size={18} />
                Add to Cart
              </button>
              <button className="w-11 h-11 rounded-xl border-2 border-gray-200 flex items-center justify-center text-gray-400 hover:border-rose-300 hover:text-rose-500 transition-colors">
                <Heart size={18} />
              </button>
              <button className="w-11 h-11 rounded-xl border-2 border-gray-200 flex items-center justify-center text-gray-400 hover:border-blue-300 hover:text-blue-500 transition-colors">
                <Share2 size={18} />
              </button>
            </div>

            {/* Trust Badges */}
            <div className="mt-8 grid grid-cols-2 gap-3">
              {[
                { icon: Truck, label: 'Free Delivery', desc: 'Orders over ৳500' },
                { icon: Shield, label: 'Quality Guarantee', desc: '100% authentic' },
                { icon: RotateCcw, label: 'Easy Returns', desc: '7-day return policy' },
                { icon: Package, label: 'Secure Packaging', desc: 'Safe delivery' },
              ].map(({ icon: Icon, label, desc }) => (
                <div key={label} className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100">
                  <Icon size={20} className="text-emerald-500 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-gray-700">{label}</p>
                    <p className="text-[10px] text-gray-400">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
