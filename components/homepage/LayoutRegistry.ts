import dynamic from 'next/dynamic';
import type { LayoutType } from '@/types/homepage-layout.types';
import React from 'react';

/**
 * Registry of dynamic, lazy-loaded components for each layout type.
 * Acts as the SINGLE SOURCE OF TRUTH for mapping Layout Types to UI Renderers.
 * Code split chunks are only downloaded if that layout is active in the zone settings.
 */
export const LATEST_RENDERER_REGISTRY: Record<LayoutType, React.ComponentType<any>> = {
  carousel: dynamic(() =>
    import('./renderers/CarouselRenderer').then((m) => m.CarouselRenderer)
  ),
  single: dynamic(() =>
    import('./renderers/SingleRenderer').then((m) => m.SingleRenderer)
  ),
  grid: dynamic(() =>
    import('./renderers/GridRenderer').then((m) => m.GridRenderer)
  ),
  hero_side: dynamic(() =>
    import('./renderers/HeroSideRenderer').then((m) => m.HeroSideRenderer)
  ),
  two_column: dynamic(() =>
    import('./renderers/TwoColumnRenderer').then((m) => m.TwoColumnRenderer)
  ),
  hero_cards: dynamic(() =>
    import('./renderers/HeroCardsRenderer').then((m) => m.HeroCardsRenderer)
  ),
  split: dynamic(() =>
    import('./renderers/SplitRenderer').then((m) => m.SplitRenderer)
  ),
  strip: dynamic(() =>
    import('./renderers/StripRenderer').then((m) => m.StripRenderer)
  ),
};
