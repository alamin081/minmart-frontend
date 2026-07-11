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

export const SingleRenderer = React.memo(function SingleRenderer({ banners, settings }: Props) {
  const router = useRouter();
  const banner = banners[0];

  if (!banner) return null;

  const imgUrl = resolveImageUrl(banner);
  const isClickable = banner.target_type !== 'none';
  const borderRadius = settings.border_radius || 'rounded-2xl';
  const paddingY = settings.padding_y || 'none';

  return (
    <div
      className={`relative w-full overflow-hidden ${borderRadius} ${paddingY} ${isClickable ? 'cursor-pointer' : ''}`}
      style={{ aspectRatio: '16/5' }}
      onClick={() => isClickable && handleBannerClick(banner, router)}
      role="region"
      aria-label="Promotional banner"
    >
      {/* Background Image */}
      {imgUrl ? (
        <img
          src={imgUrl}
          alt={banner.alt_text || banner.heading || 'Promotional banner'}
          className="absolute inset-0 w-full h-full object-cover"
          loading="eager" // Hero Top/Bottom Single banners get eager load priority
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
});
