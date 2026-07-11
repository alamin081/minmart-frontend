'use client';

import React from 'react';
import { useHomepageLayouts } from '@/hooks/use-homepage-layouts';
import { usePublicBanners } from '@/hooks/use-promo-banners';
import { LayoutEngine } from './LayoutEngine';
import { LayoutSkeleton } from './skeletons/LayoutSkeleton';
import { ErrorBoundary } from './ErrorBoundary';
import type { PlacementZone } from '@/types/promo-banner.types';

interface Props {
  zone: PlacementZone;
  className?: string;
}

export const DynamicLayoutSection = React.memo(function DynamicLayoutSection({
  zone,
  className = '',
}: Props) {
  // 1. Fetch layout configurations and active banners in parallel (React Query cache)
  const { data: configs, isLoading: isConfigsLoading, isError: isConfigsError } = useHomepageLayouts();
  const { data: banners, isLoading: isBannersLoading, isError: isBannersError } = usePublicBanners(zone);

  // 2. Loading state: Render aspect-ratio skeletons to prevent Cumulative Layout Shift (CLS)
  if (isConfigsLoading || isBannersLoading) {
    return <LayoutSkeleton zone={zone} />;
  }

  // 3. Error state: fallback silently to hide zone if api fails completely
  if (isConfigsError || isBannersError || !configs || !banners) {
    return null;
  }

  // 4. Match configuration by Placement Zone
  const config = configs.find((c) => c.placement_zone === zone);
  
  // If config is disabled or layout settings are missing, return null
  if (!config || !config.is_active) {
    return null;
  }

  // 5. Empty state: do not render container if there are no active banners in the zone
  if (banners.length === 0) {
    return null;
  }

  const layoutType = config.layout_type;
  const settings = config.settings || {};

  return (
    <ErrorBoundary>
      <div className={className}>
        <LayoutEngine
          layoutType={layoutType}
          settings={settings}
          banners={banners}
        />
      </div>
    </ErrorBoundary>
  );
});
