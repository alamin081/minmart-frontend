/**
 * FeaturedCollections — Homepage horizontal-scroll collection cards
 *
 * Shows up to 5 featured collections with product previews.
 * Each card links to the full collection page.
 */
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronRight, Package, Sparkles } from 'lucide-react';
import { collectionApi, type HomepageCollection } from '@/lib/api/collection.api';

export function FeaturedCollections() {
  const [collections, setCollections] = useState<HomepageCollection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      // Delay to avoid competing with homepage's category+product fetches
      await new Promise((r) => setTimeout(r, 800));
      try {
        const data = await collectionApi.getHomepage(6);
        if (!cancelled) setCollections(data.slice(0, 5));
      } catch {
        // Silently fail — homepage should still render
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  if (!loading && collections.length === 0) return null;

  return (
    <section className="py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 px-1">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-md shadow-violet-200">
            <Sparkles className="text-white" size={16} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">Collections</h2>
            <p className="text-xs text-gray-400">Curated picks for you</p>
          </div>
        </div>
        <Link
          href="/collections"
          className="flex items-center gap-1 text-sm font-semibold text-violet-600 hover:text-violet-800 transition-colors"
        >
          View All
          <ChevronRight size={16} />
        </Link>
      </div>

      {/* Horizontal scroll */}
      <div className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory scrollbar-hide -mx-1 px-1">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="snap-start flex-shrink-0 w-[280px] rounded-2xl border border-gray-100 bg-white animate-pulse overflow-hidden"
              >
                <div className="h-32 bg-gray-100" />
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-gray-100 rounded-lg w-2/3" />
                  <div className="h-3 bg-gray-100 rounded-lg w-1/3" />
                  <div className="flex gap-2">
                    {Array.from({ length: 4 }).map((_, j) => (
                      <div key={j} className="w-12 h-12 bg-gray-100 rounded-lg" />
                    ))}
                  </div>
                </div>
              </div>
            ))
          : collections.map((col) => (
              <Link
                key={col.id}
                href={`/collections/${col.slug}`}
                className="snap-start flex-shrink-0 w-[280px] rounded-2xl border border-gray-100 bg-white hover:border-violet-200 hover:shadow-lg hover:shadow-violet-50 transition-all duration-300 overflow-hidden group"
              >
                {/* Banner */}
                <div className="h-32 bg-gradient-to-br from-violet-100 via-purple-50 to-fuchsia-100 relative overflow-hidden">
                  {col.image_url ? (
                    <img
                      src={col.image_url}
                      alt={col.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Package className="text-violet-300" size={40} />
                    </div>
                  )}
                  {/* Overlay gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                  {/* Product count badge */}
                  <div className="absolute bottom-2 right-2 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-full">
                    <span className="text-[11px] font-bold text-violet-700">
                      {col.total_products} items
                    </span>
                  </div>
                </div>

                {/* Info */}
                <div className="p-3.5">
                  <h3 className="text-sm font-bold text-gray-900 truncate group-hover:text-violet-700 transition-colors">
                    {col.name}
                  </h3>
                  {col.description && (
                    <p className="text-[11px] text-gray-400 mt-0.5 line-clamp-1">
                      {col.description}
                    </p>
                  )}

                  {/* Product thumbnails */}
                  {col.products && col.products.length > 0 && (
                    <div className="flex gap-1.5 mt-3">
                      {col.products.slice(0, 5).map((p: any, i: number) => (
                        <div
                          key={p.id || i}
                          className="w-11 h-11 rounded-lg bg-gray-50 border border-gray-100 overflow-hidden flex-shrink-0"
                        >
                          {p.images && p.images.length > 0 ? (
                            <img
                              src={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/product-images/file/${p.images[0].id}`}
                              alt={p.name}
                              className="w-full h-full object-cover"
                              loading="lazy"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Package className="text-gray-200" size={14} />
                            </div>
                          )}
                        </div>
                      ))}
                      {col.total_products > 5 && (
                        <div className="w-11 h-11 rounded-lg bg-violet-50 border border-violet-100 flex items-center justify-center flex-shrink-0">
                          <span className="text-[10px] font-bold text-violet-600">
                            +{col.total_products - 5}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </Link>
            ))}
      </div>
    </section>
  );
}
