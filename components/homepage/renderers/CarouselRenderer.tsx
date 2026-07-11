'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import type { PromoBanner } from '@/types/promo-banner.types';
import type { LayoutSettings } from '@/types/homepage-layout.types';
import { resolveImageUrl, handleBannerClick } from '../utils/banner.utils';

interface Props {
  banners: PromoBanner[];
  settings: LayoutSettings;
}

export const CarouselRenderer = React.memo(function CarouselRenderer({ banners, settings }: Props) {
  const router = useRouter();
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const count = banners.length;
  const autoPlay = settings.auto_play ?? true;
  const speed = settings.transition_speed ?? 5000;
  const animationType = settings.animation_type || 'slide';
  const borderRadius = settings.border_radius || 'rounded-2xl';
  const paddingY = settings.padding_y || 'none';

  const startAutoSlide = useCallback(() => {
    if (count <= 1 || !autoPlay) return;
    intervalRef.current = setInterval(() => {
      setCurrent((prev) => (prev + 1) % count);
    }, speed);
  }, [count, autoPlay, speed]);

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

  const goTo = (index: number) => {
    stopAutoSlide();
    setCurrent(index);
    if (!isPaused) startAutoSlide();
  };

  const goNext = () => goTo((current + 1) % count);
  const goPrev = () => goTo((current - 1 + count) % count);

  if (count === 0) return null;

  return (
    <div
      className={`relative w-full overflow-hidden group ${borderRadius} ${paddingY}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      role="region"
      aria-roledescription="carousel"
      aria-label="Promotional Carousel"
    >
      {/* Slides Container */}
      <div
        className="flex transition-transform duration-500 ease-in-out"
        style={{
          transform: animationType === 'slide' ? `translateX(-${current * 100}%)` : 'none',
        }}
      >
        {banners.map((banner, idx) => {
          const imgUrl = resolveImageUrl(banner);
          const isClickable = banner.target_type !== 'none';
          const isVisible = idx === current;

          return (
            <div
              key={banner.id}
              className={`w-full flex-shrink-0 relative ${isClickable ? 'cursor-pointer' : ''} ${
                animationType === 'fade'
                  ? `transition-opacity duration-700 ease-in-out absolute inset-0 ${isVisible ? 'opacity-100 z-10' : 'opacity-0 z-0'}`
                  : ''
              } ${
                animationType === 'zoom' && isVisible
                  ? 'animate-zoom-in'
                  : ''
              }`}
              style={{
                aspectRatio: '16/5',
                position: animationType !== 'slide' ? 'relative' : undefined,
                display: animationType !== 'slide' && !isVisible ? 'none' : 'block',
              }}
              onClick={() => isClickable && handleBannerClick(banner, router)}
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

      {/* Navigation Arrows */}
      {count > 1 && (
        <>
          <button
            onClick={(e) => { e.stopPropagation(); goPrev(); }}
            className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 bg-white/90 backdrop-blur rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white z-20"
            aria-label="Previous banner"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); goNext(); }}
            className="absolute right-2 sm:left-auto sm:right-4 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 bg-white/90 backdrop-blur rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white z-20"
            aria-label="Next banner"
          >
            <ChevronRight size={18} />
          </button>
        </>
      )}

      {/* Dots Navigation */}
      {count > 1 && (
        <div className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-20">
          {banners.map((_, idx) => (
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
});
