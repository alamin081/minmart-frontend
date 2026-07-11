'use client';

import React from 'react';
import type { PlacementZone } from '@/types/promo-banner.types';

interface Props {
  zone: PlacementZone;
}

export function LayoutSkeleton({ zone }: Props) {
  // Render matching aspect ratio boxes according to the zone to prevent CLS
  const aspectClass = {
    HERO_TOP: 'aspect-[16/5]',
    HERO_BOTTOM: 'aspect-[16/5]',
    MID_PAGE: 'aspect-[2/1]',
    BOTTOM: 'aspect-[16/5]',
    SIDEBAR: 'aspect-[16/5]',
  }[zone];

  return (
    <div
      className={`w-full rounded-2xl bg-gray-100 animate-pulse ${aspectClass}`}
      style={{ minHeight: zone === 'MID_PAGE' ? '250px' : '300px' }}
    />
  );
}
