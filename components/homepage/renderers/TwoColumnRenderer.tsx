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

export const TwoColumnRenderer = React.memo(function TwoColumnRenderer({ banners, settings }: Props) {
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
            ? `flex overflow-x-auto snap-x snap-mandatory scrollbar-none ${gapClass} sm:grid sm:grid-cols-2`
            : `grid grid-cols-1 sm:grid-cols-2 ${gapClass}`
        }
      >
        {banners.slice(0, 2).map((banner) => {
          const imgUrl = resolveImageUrl(banner);
          const isClickable = banner.target_type !== 'none';
          return (
            <div
              key={banner.id}
              onClick={() => isClickable && handleBannerClick(banner, router)}
              className={`relative overflow-hidden group ${borderRadius} ${
                isClickable ? 'cursor-pointer' : ''
              } ${isScroll ? 'w-[85vw] sm:w-auto flex-shrink-0 snap-start' : 'w-full'}`}
              style={{ aspectRatio: '2/1' }}
            >
              {imgUrl ? (
                <img
                  src={imgUrl}
                  alt={banner.alt_text || banner.heading || 'Promotional banner'}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  loading="lazy"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 to-rose-500" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5">
                {banner.heading && (
                  <h4 className="text-white font-bold text-base sm:text-lg drop-shadow">
                    {banner.heading}
                  </h4>
                )}
                {banner.sub_heading && (
                  <p className="text-white/80 text-xs drop-shadow line-clamp-1 mt-0.5">
                    {banner.sub_heading}
                  </p>
                )}
                {banner.cta_text && (
                  <div className="mt-2.5">
                    <span
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded text-white text-xs font-semibold"
                      style={{ backgroundColor: banner.cta_color || '#3B82F6' }}
                    >
                      {banner.cta_text}
                      {isClickable && <ExternalLink size={12} />}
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
