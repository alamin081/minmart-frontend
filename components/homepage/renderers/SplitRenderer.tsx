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

export const SplitRenderer = React.memo(function SplitRenderer({ banners, settings }: Props) {
  const router = useRouter();

  const first = banners[0];
  const second = banners[1];

  if (!first || !second) return null;

  const isScroll = settings.mobile_behavior === 'scroll';
  const paddingY = settings.padding_y || 'none';

  // Extract Tailwind border radius class (e.g. rounded-xl -> xl, rounded-2xl -> 2xl)
  const borderType = settings.border_radius || 'rounded-xl';

  return (
    <div className={`w-full ${paddingY}`}>
      <div
        className={
          isScroll
            ? 'flex overflow-x-auto snap-x snap-mandatory scrollbar-none gap-0 sm:grid sm:grid-cols-2'
            : 'grid grid-cols-1 sm:grid-cols-2 gap-0'
        }
      >
        {/* Left Split Banner */}
        <div
          onClick={() => first.target_type !== 'none' && handleBannerClick(first, router)}
          className={`relative overflow-hidden group w-full ${
            first.target_type !== 'none' ? 'cursor-pointer' : ''
          } ${
            isScroll
              ? `${borderType} w-[85vw] sm:w-auto flex-shrink-0 snap-start`
              : `sm:rounded-l-2xl sm:rounded-r-none rounded-t-2xl rounded-b-none`
          }`}
          style={{ aspectRatio: '2.4/1' }}
        >
          {resolveImageUrl(first) ? (
            <img
              src={resolveImageUrl(first)!}
              alt={first.alt_text || first.heading || 'Split banner left'}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 to-purple-600" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5">
            {first.heading && (
              <h4 className="text-white font-bold text-sm sm:text-base drop-shadow">{first.heading}</h4>
            )}
            {first.sub_heading && (
              <p className="text-white/80 text-[10px] sm:text-xs drop-shadow line-clamp-1 mt-0.5">
                {first.sub_heading}
              </p>
            )}
          </div>
        </div>

        {/* Right Split Banner */}
        <div
          onClick={() => second.target_type !== 'none' && handleBannerClick(second, router)}
          className={`relative overflow-hidden group w-full ${
            second.target_type !== 'none' ? 'cursor-pointer' : ''
          } ${
            isScroll
              ? `${borderType} w-[85vw] sm:w-auto flex-shrink-0 snap-start`
              : `sm:rounded-r-2xl sm:rounded-l-none rounded-b-2xl rounded-t-none`
          }`}
          style={{ aspectRatio: '2.4/1' }}
        >
          {resolveImageUrl(second) ? (
            <img
              src={resolveImageUrl(second)!}
              alt={second.alt_text || second.heading || 'Split banner right'}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500 to-pink-500" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5">
            {second.heading && (
              <h4 className="text-white font-bold text-sm sm:text-base drop-shadow">{second.heading}</h4>
            )}
            {second.sub_heading && (
              <p className="text-white/80 text-[10px] sm:text-xs drop-shadow line-clamp-1 mt-0.5">
                {second.sub_heading}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});
