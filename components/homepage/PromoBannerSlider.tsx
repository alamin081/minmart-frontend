/**
 * PromoBannerSlider — Auto-sliding carousel for promo banners per placement zone.
 *
 * Features:
 * - Auto-slides every 5 seconds (pauses on hover)
 * - Manual navigation (dots + arrows)
 * - Click navigates to target (collection/category/product/external URL)
 * - Responsive (full-width mobile, contained desktop)
 * - CSS-only animations (no heavy JS library)
 * - ARIA-friendly (keyboard navigable, screen reader support)
 * - Lazy loading images
 */
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { usePublicBanners } from '@/hooks/use-promo-banners';
import type { PromoBanner, PlacementZone } from '@/types/promo-banner.types';
import { env } from '@/config/env';
import { ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';

interface Props {
  zone: PlacementZone;
  className?: string;
}

export function PromoBannerSlider({ zone, className = '' }: Props) {
  const router = useRouter();
  const { data: banners, isLoading } = usePublicBanners(zone);
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const items = banners || [];
  const count = items.length;

  // ─── Auto-slide ───────────────────────────────────────────
  const startAutoSlide = useCallback(() => {
    if (count <= 1) return;
    intervalRef.current = setInterval(() => {
      setCurrent((prev) => (prev + 1) % count);
    }, 5000);
  }, [count]);

  const stopAutoSlide = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!isPaused && count > 1) {
      startAutoSlide();
    }
    return stopAutoSlide;
  }, [isPaused, count, startAutoSlide, stopAutoSlide]);

  // ─── Navigation ───────────────────────────────────────────
  const goTo = (index: number) => {
    stopAutoSlide();
    setCurrent(index);
    if (!isPaused) startAutoSlide();
  };

  const goNext = () => goTo((current + 1) % count);
  const goPrev = () => goTo((current - 1 + count) % count);

  // ─── Click Handler ────────────────────────────────────────
  const handleBannerClick = (banner: PromoBanner) => {
    switch (banner.target_type) {
      case 'collection':
        if (banner.collection_id) router.push(`/collections/${banner.collection_id}`);
        break;
      case 'category':
        if (banner.category_id) router.push(`/categories/${banner.category_id}`);
        break;
      case 'product':
        if (banner.product_id) router.push(`/products/${banner.product_id}`);
        break;
      case 'external_url':
        if (banner.target_url) window.open(banner.target_url, '_blank', 'noopener,noreferrer');
        break;
      case 'none':
      default:
        break;
    }
  };

  const resolveImageUrl = (banner: PromoBanner) => {
    if (!banner.image_url) return null;
    if (banner.image_url.startsWith('http')) return banner.image_url;
    return `${env.API_BASE_URL.replace('/api/v1', '')}${banner.image_url}`;
  };

  // ─── Don't render if no banners ───────────────────────────
  if (isLoading) {
    return (
      <div className={`w-full rounded-2xl bg-gray-100 animate-pulse ${className}`} style={{ aspectRatio: '16/5' }} />
    );
  }

  if (count === 0) return null;

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl group ${className}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      role="region"
      aria-roledescription="carousel"
      aria-label={`Promotional banners — ${zone}`}
    >
      {/* Slides Container */}
      <div
        className="flex transition-transform duration-500 ease-in-out"
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {items.map((banner, idx) => {
          const imgUrl = resolveImageUrl(banner);
          const isClickable = banner.target_type !== 'none';

          return (
            <div
              key={banner.id}
              className={`w-full flex-shrink-0 relative ${isClickable ? 'cursor-pointer' : ''}`}
              style={{ aspectRatio: '16/5' }}
              onClick={() => isClickable && handleBannerClick(banner)}
              role="group"
              aria-roledescription="slide"
              aria-label={`${idx + 1} of ${count}: ${banner.heading || banner.alt_text || 'Banner'}`}
            >
              {/* Background Image */}
              {imgUrl ? (
                <img
                  src={imgUrl}
                  alt={banner.alt_text || banner.heading || 'Promotional banner'}
                  className="absolute inset-0 w-full h-full object-cover"
                  loading={idx === 0 ? 'eager' : 'lazy'}
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500" />
              )}

              {/* Text Overlay */}
              <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/25 to-transparent" />
              <div className="absolute inset-0 flex flex-col justify-center px-6 sm:px-10 md:px-16">
                {banner.heading && (
                  <h3 className="text-lg sm:text-2xl md:text-3xl font-bold text-white mb-1 sm:mb-2 drop-shadow-lg max-w-xl">
                    {banner.heading}
                  </h3>
                )}
                {banner.sub_heading && (
                  <p className="text-xs sm:text-sm md:text-base text-white/85 mb-3 sm:mb-4 max-w-lg drop-shadow">
                    {banner.sub_heading}
                  </p>
                )}
                {banner.cta_text && (
                  <div>
                    <span
                      className="inline-flex items-center gap-1.5 px-4 py-2 sm:px-5 sm:py-2.5 rounded-lg text-white text-xs sm:text-sm font-semibold shadow-lg hover:opacity-90 transition-opacity"
                      style={{ backgroundColor: banner.cta_color || '#3B82F6' }}
                    >
                      {banner.cta_text}
                      {isClickable && <ExternalLink size={14} />}
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Navigation Arrows (hidden on single slide) */}
      {count > 1 && (
        <>
          <button
            onClick={(e) => { e.stopPropagation(); goPrev(); }}
            className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 bg-white/90 backdrop-blur rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white"
            aria-label="Previous banner"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); goNext(); }}
            className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 bg-white/90 backdrop-blur rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white"
            aria-label="Next banner"
          >
            <ChevronRight size={18} />
          </button>
        </>
      )}

      {/* Dots Navigation */}
      {count > 1 && (
        <div className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
          {items.map((_, idx) => (
            <button
              key={idx}
              onClick={(e) => { e.stopPropagation(); goTo(idx); }}
              className={`rounded-full transition-all duration-300 ${
                idx === current
                  ? 'w-6 h-2 bg-white'
                  : 'w-2 h-2 bg-white/50 hover:bg-white/75'
              }`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
