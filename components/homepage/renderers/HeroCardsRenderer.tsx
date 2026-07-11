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

export const HeroCardsRenderer = React.memo(function HeroCardsRenderer({ banners, settings }: Props) {
  const router = useRouter();

  const heroBanner = banners[0];
  const cardBanners = banners.slice(1);

  if (!heroBanner) return null;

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
    <div className={`w-full ${paddingY} space-y-4`}>
      {/* 1. Large Top Hero Banner */}
      <div
        onClick={() => heroBanner.target_type !== 'none' && handleBannerClick(heroBanner, router)}
        className={`relative overflow-hidden group w-full ${
          heroBanner.target_type !== 'none' ? 'cursor-pointer' : ''
        } ${borderRadius}`}
        style={{ aspectRatio: '16/5' }}
      >
        {resolveImageUrl(heroBanner) ? (
          <img
            src={resolveImageUrl(heroBanner)!}
            alt={heroBanner.alt_text || heroBanner.heading || 'Promo banner'}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-[101%]"
            loading="lazy"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-center px-6 sm:px-12">
          {heroBanner.heading && (
            <h3 className="text-base sm:text-2xl font-bold text-white mb-1 drop-shadow">
              {heroBanner.heading}
            </h3>
          )}
          {heroBanner.sub_heading && (
            <p className="text-[10px] sm:text-sm text-white/80 mb-3 drop-shadow line-clamp-1 max-w-md">
              {heroBanner.sub_heading}
            </p>
          )}
          {heroBanner.cta_text && (
            <div>
              <span
                className="inline-flex items-center gap-1 px-3 py-1 rounded text-white text-[10px] sm:text-xs font-semibold shadow"
                style={{ backgroundColor: heroBanner.cta_color || '#3B82F6' }}
              >
                {heroBanner.cta_text}
                {heroBanner.target_type !== 'none' && <ExternalLink size={10} />}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* 2. Small Promo Cards Row */}
      {cardBanners.length > 0 && (
        <div
          className={
            isScroll
              ? `flex overflow-x-auto snap-x snap-mandatory scrollbar-none ${gapClass} sm:grid ${
                  cardBanners.length === 3
                    ? 'sm:grid-cols-2 md:grid-cols-3'
                    : cardBanners.length === 2
                    ? 'sm:grid-cols-2'
                    : cardBanners.length === 1
                    ? 'grid-cols-1'
                    : 'sm:grid-cols-2 md:grid-cols-4'
                }`
              : `grid ${
                  cardBanners.length === 3
                    ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3'
                    : cardBanners.length === 2
                    ? 'grid-cols-2'
                    : cardBanners.length === 1
                    ? 'grid-cols-1'
                    : 'grid-cols-2 md:grid-cols-4'
                } ${gapClass}`
          }
        >
          {cardBanners.map((card) => {
            const imgUrl = resolveImageUrl(card);
            const isClickable = card.target_type !== 'none';
            return (
              <div
                key={card.id}
                onClick={() => isClickable && handleBannerClick(card, router)}
                className={`relative overflow-hidden group border border-gray-100 ${borderRadius} ${
                  isClickable ? 'cursor-pointer' : ''
                } ${isScroll ? 'w-[45vw] sm:w-auto flex-shrink-0 snap-start' : 'w-full'}`}
                style={{ aspectRatio: '2/1' }}
              >
                {imgUrl ? (
                  <img
                    src={imgUrl}
                    alt={card.alt_text || card.heading || 'Promo card banner'}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 to-purple-600" />
                )}
                <div className="absolute inset-0 bg-black/35" />
                <div className="absolute inset-0 flex flex-col justify-center px-4">
                  {card.heading && (
                    <h4 className="text-xs sm:text-sm font-bold text-white drop-shadow truncate">
                      {card.heading}
                    </h4>
                  )}
                  {card.sub_heading && (
                    <p className="text-white/80 text-[9px] sm:text-xs drop-shadow line-clamp-1 truncate mt-0.5">
                      {card.sub_heading}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
});
