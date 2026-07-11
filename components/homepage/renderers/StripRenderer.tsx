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

export const StripRenderer = React.memo(function StripRenderer({ banners, settings }: Props) {
  const router = useRouter();
  const banner = banners[0];

  if (!banner) return null;

  const imgUrl = resolveImageUrl(banner);
  const isClickable = banner.target_type !== 'none';
  const borderRadius = settings.border_radius || 'rounded-xl';
  const paddingY = settings.padding_y || 'none';

  return (
    <div className={`w-full ${paddingY}`}>
      <div
        onClick={() => isClickable && handleBannerClick(banner, router)}
        className={`relative w-full overflow-hidden flex items-center justify-between px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-700 text-white ${
          isClickable ? 'cursor-pointer' : ''
        } ${borderRadius}`}
        style={{ minHeight: '50px' }}
      >
        {imgUrl && (
          <img
            src={imgUrl}
            alt={banner.alt_text || 'Strip promotion'}
            className="absolute inset-0 w-full h-full object-cover opacity-20"
            loading="lazy"
          />
        )}

        <div className="relative flex items-center gap-3 w-full justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
            {banner.heading && (
              <span className="font-bold text-xs sm:text-sm drop-shadow">
                {banner.heading}
              </span>
            )}
            {banner.sub_heading && (
              <span className="text-[10px] sm:text-xs text-white/90 drop-shadow line-clamp-1">
                {banner.sub_heading}
              </span>
            )}
          </div>
          {banner.cta_text && (
            <div>
              <span
                className="inline-flex items-center gap-1 px-3 py-1 rounded text-white text-[10px] sm:text-xs font-semibold whitespace-nowrap shadow"
                style={{ backgroundColor: banner.cta_color || '#10B981' }}
              >
                {banner.cta_text}
                {isClickable && <ExternalLink size={10} />}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});
