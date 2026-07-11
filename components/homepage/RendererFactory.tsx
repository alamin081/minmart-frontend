import React from 'react';
import { LATEST_RENDERER_REGISTRY } from './LayoutRegistry';
import type { LayoutType } from '@/types/homepage-layout.types';

export const RendererFactory = {
  /**
   * Resolves the corresponding layout renderer component based on registry config.
   * Falls back to 'carousel' layout if layoutType is invalid/missing.
   */
  getRenderer(layoutType: LayoutType): React.ComponentType<any> {
    const component = LATEST_RENDERER_REGISTRY[layoutType];
    if (!component) {
      console.warn(`[LayoutEngine] No registered renderer found for layout type: "${layoutType}". Falling back to carousel.`);
      return LATEST_RENDERER_REGISTRY.carousel;
    }
    return component;
  },
};
