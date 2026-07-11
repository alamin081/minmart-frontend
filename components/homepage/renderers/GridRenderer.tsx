'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { ExternalLink } from 'lucide-react';
import type { PromoBanner } from '@/types/promo-banner.types';
import type { LayoutSettings } from '@/types/homepage-layout.types';
import { resolveImageUrl, handleBannerClick } from '../utils/banner.utils';

interface Props {
  banners: PromoBanner[];
  settings: LayoutSettings;
}

export const GridRenderer = React.memo(function GridRenderer({ banners, settings }: Props) {
  const router = useRouter();

  const gapClass = {
    none: 'gap-0',
    small: 'gap-2',
    medium: 'gap-4',
    large: 'gap-6',
  }[settings.gap || 'medium'];

  const isScroll = settings.mobile_behavior === 'scroll';
  const borderRadius = settings.border_radius || 'rounded-xl';
  const paddingY = settings.padding_y || 'none';

  return (
    <div className={`w-full ${paddingY}`}>
      <div
        className={
          isScroll
            ? `flex overflow-x-auto snap-x snap-mandatory scrollbar-none ${gapClass} sm:grid sm:grid-cols-2 md:grid-cols-3`
            : `grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 ${gapClass}`
        }
      >
        {banners.map((banner) => {
          const imgUrl = resolveImageUrl(banner);
          const isClickable = banner.target_type !== 'none';

          return (
            <div
              key={banner.id}
              onClick={() => isClickable && handleBannerClick(banner, router)}
              className={`relative overflow-hidden group border border-gray-100 ${borderRadius} ${
                isClickable ? 'cursor-pointer' : ''
              } ${isScroll ? 'w-[85vw] sm:w-auto flex-shrink-0 snap-start' : 'w-full'}`}
              style={{ aspectRatio: '3/2' }}
            >
              {/* Background Image */}
              {imgUrl ? (
                <img
                  src={imgUrl}
                  alt={banner.alt_text || banner.heading || 'Promotional banner'}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  loading="lazy"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500 to-pink-500" />
              )}

              {/* Content Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4">
                {banner.heading && (
                  <h4 className="text-white font-bold text-sm sm:text-base drop-shadow">
                    {banner.heading}
                  </h4>
                )}
                {banner.sub_heading && (
                  <p className="text-white/80 text-[10px] sm:text-xs drop-shadow mt-0.5 line-clamp-1">
                    {banner.sub_heading}
                  </p>
                )}
                {banner.cta_text && (
                  <div className="mt-2">
                    <span
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-white text-[10px] sm:text-xs font-semibold"
                      style={{ backgroundColor: banner.cta_color || '#3B82F6' }}
                    >
                      {banner.cta_text}
                      {isClickable && <ExternalLink size={10} />}
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
});
