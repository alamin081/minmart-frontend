'use client';

import React from 'react';
import { RendererFactory } from './RendererFactory';
import type { PromoBanner } from '@/types/promo-banner.types';
import type { LayoutType, LayoutSettings } from '@/types/homepage-layout.types';

interface Props {
  layoutType: LayoutType;
  settings: LayoutSettings;
  banners: PromoBanner[];
}

export const LayoutEngine = React.memo(function LayoutEngine({
  layoutType,
  settings,
  banners,
}: Props) {
  // Resolve renderer from factory
  const RendererComponent = RendererFactory.getRenderer(layoutType);

  // Render the selected component
  return <RendererComponent banners={banners} settings={settings} />;
});
