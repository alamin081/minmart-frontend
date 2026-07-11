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

export const HeroSideRenderer = React.memo(function HeroSideRenderer({ banners, settings }: Props) {
  const router = useRouter();

  const heroBanner = banners[0];
  const sideTop = banners[1];
  const sideBottom = banners[2];

  if (!heroBanner) return null;

  const gapClass = {
    none: 'gap-0',
    small: 'gap-2',
    medium: 'gap-4',
    large: 'gap-6',
  }[settings.gap || 'medium'];

  const hideSecondaryOnMobile = settings.mobile_behavior === 'hide_secondary';
  const borderRadius = settings.border_radius || 'rounded-xl';
  const paddingY = settings.padding_y || 'none';

  return (
    <div className={`w-full ${paddingY}`}>
      <div className={`flex flex-col md:flex-row ${gapClass}`}>
        {/* Left: Large Hero Banner (66% Width on desktop) */}
        <div
          onClick={() => heroBanner.target_type !== 'none' && handleBannerClick(heroBanner, router)}
          className={`relative overflow-hidden group w-full md:w-2/3 ${
            heroBanner.target_type !== 'none' ? 'cursor-pointer' : ''
          } ${borderRadius}`}
          style={{ aspectRatio: '95/42' }}
        >
          {resolveImageUrl(heroBanner) ? (
            <img
              src={resolveImageUrl(heroBanner)!}
              alt={heroBanner.alt_text || heroBanner.heading || 'Promo banner'}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-[102%]"
              loading="lazy"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 to-purple-600" />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-center px-6 sm:px-12">
            {heroBanner.heading && (
              <h3 className="text-lg sm:text-2xl font-bold text-white mb-1 drop-shadow-md">
                {heroBanner.heading}
              </h3>
            )}
            {heroBanner.sub_heading && (
              <p className="text-xs sm:text-sm text-white/80 mb-3 drop-shadow max-w-md">
                {heroBanner.sub_heading}
              </p>
            )}
            {heroBanner.cta_text && (
              <div>
                <span
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded text-white text-xs font-semibold"
                  style={{ backgroundColor: heroBanner.cta_color || '#3B82F6' }}
                >
                  {heroBanner.cta_text}
                  {heroBanner.target_type !== 'none' && <ExternalLink size={12} />}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Right: Two Stacked Side Banners (33% Width on desktop) */}
        {sideTop && sideBottom && (
          <div
            className={`w-full md:w-1/3 flex flex-col ${gapClass} ${
              hideSecondaryOnMobile ? 'hidden md:flex' : 'flex'
            }`}
          >
            {[sideTop, sideBottom].map((side) => {
              const imgUrl = resolveImageUrl(side);
              const isClickable = side.target_type !== 'none';
              return (
                <div
                  key={side.id}
                  onClick={() => isClickable && handleBannerClick(side, router)}
                  className={`relative overflow-hidden group flex-1 ${
                    isClickable ? 'cursor-pointer' : ''
                  } ${borderRadius}`}
                  style={{ aspectRatio: '45/20' }}
                >
                  {imgUrl ? (
                    <img
                      src={imgUrl}
                      alt={side.alt_text || side.heading || 'Promo side banner'}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-pink-500 to-rose-600" />
                  )}
                  <div className="absolute inset-0 bg-black/35" />
                  <div className="absolute inset-0 flex flex-col justify-center px-6">
                    {side.heading && (
                      <h4 className="text-sm sm:text-base font-bold text-white drop-shadow">
                        {side.heading}
                      </h4>
                    )}
                    {side.sub_heading && (
                      <p className="text-white/85 text-[10px] sm:text-xs drop-shadow line-clamp-1">
                        {side.sub_heading}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
});
