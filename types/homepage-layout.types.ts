import type { PlacementZone } from './promo-banner.types';

export type LayoutType =
  | 'carousel'
  | 'single'
  | 'grid'
  | 'hero_side'
  | 'two_column'
  | 'hero_cards'
  | 'split'
  | 'strip';

export interface LayoutSettings {
  animation_type?: 'slide' | 'fade' | 'zoom' | 'none';
  auto_play?: boolean;
  transition_speed?: number; // millisecond (e.g. 5000 = 5s)
  gap?: 'none' | 'small' | 'medium' | 'large';
  border_radius?: 'none' | 'rounded' | 'rounded-lg' | 'rounded-2xl' | 'rounded-full';
  padding_y?: 'none' | 'py-2' | 'py-4' | 'py-6';
  mobile_behavior?: 'stack' | 'scroll' | 'hide_secondary';
}

export interface HomepageLayoutConfig {
  id: number;
  placement_zone: PlacementZone;
  layout_type: LayoutType;
  settings: LayoutSettings | null;
  is_active: boolean;
  updated_by?: number;
  created_at: string;
  updated_at: string;
  updater?: { id: number; name: string; role: string };
}

export interface UpdateLayoutConfigRequest {
  layout_type?: LayoutType;
  is_active?: boolean;
  settings?: LayoutSettings;
}

/**
 * Enterprise Layout Capability Matrix Configuration Schema.
 * Defines exact parameter rules for each layout type.
 * Acts as the SINGLE SOURCE OF TRUTH for Admin Form validation/visibility logic.
 */
export interface LayoutCapability {
  name: string;
  description: string;
  minBanners: number;
  maxBanners: number;
  allowedRangeLabel: string;
  requiresFixedCount: boolean;
  requiredCount?: number;
  recommendedAspect: string;
  supportedSettings: {
    animation_type: boolean;
    auto_play: boolean;
    transition_speed: boolean;
    gap: boolean;
    border_radius: boolean;
    padding_y: boolean;
    mobile_behavior: boolean;
  };
}

export const LAYOUT_CAPABILITY_MATRIX: Record<LayoutType, LayoutCapability> = {
  carousel: {
    name: 'Carousel / Slider',
    description: 'Auto-sliding banners in loop (Hero Campaign standard)',
    minBanners: 1,
    maxBanners: 10,
    allowedRangeLabel: '1 to 10 banners',
    requiresFixedCount: false,
    recommendedAspect: '16:5 (Desktop) / 16:9 (Mobile)',
    supportedSettings: {
      animation_type: true,
      auto_play: true,
      transition_speed: true,
      gap: false,
      border_radius: true,
      padding_y: true,
      mobile_behavior: false,
    },
  },
  single: {
    name: 'Single Banner',
    description: 'Full-width single hero announcement',
    minBanners: 1,
    maxBanners: 1,
    allowedRangeLabel: 'Exactly 1 banner',
    requiresFixedCount: true,
    requiredCount: 1,
    recommendedAspect: '16:5 (Desktop) / 16:9 (Mobile)',
    supportedSettings: {
      animation_type: false,
      auto_play: false,
      transition_speed: false,
      gap: false,
      border_radius: true,
      padding_y: true,
      mobile_behavior: false,
    },
  },
  grid: {
    name: 'Grid Layout (3-Column)',
    description: 'Multi-column static card grid (multiples of 3)',
    minBanners: 3,
    maxBanners: 9,
    allowedRangeLabel: 'Multiples of 3 (3, 6, 9)',
    requiresFixedCount: false,
    recommendedAspect: '3:2 Aspect ratio cards',
    supportedSettings: {
      animation_type: false,
      auto_play: false,
      transition_speed: false,
      gap: true,
      border_radius: true,
      padding_y: true,
      mobile_behavior: true, // stack vs scroll
    },
  },
  hero_side: {
    name: 'Hero + Side Layout',
    description: '1 Large left banner (66%) + 2 stacked right banners (33%)',
    minBanners: 3,
    maxBanners: 3,
    allowedRangeLabel: 'Exactly 3 banners',
    requiresFixedCount: true,
    requiredCount: 3,
    recommendedAspect: 'Hero aspect 95:42, Side aspect 45:20',
    supportedSettings: {
      animation_type: false,
      auto_play: false,
      transition_speed: false,
      gap: true,
      border_radius: true,
      padding_y: true,
      mobile_behavior: true, // stack vs hide_secondary
    },
  },
  two_column: {
    name: 'Two Column Layout',
    description: 'Parallel side-by-side promotions (50% / 50%)',
    minBanners: 2,
    maxBanners: 2,
    allowedRangeLabel: 'Exactly 2 banners',
    requiresFixedCount: true,
    requiredCount: 2,
    recommendedAspect: '2:1 Aspect ratio',
    supportedSettings: {
      animation_type: false,
      auto_play: false,
      transition_speed: false,
      gap: true,
      border_radius: true,
      padding_y: true,
      mobile_behavior: true, // stack vs scroll
    },
  },
  hero_cards: {
    name: 'Hero + Cards Layout',
    description: '1 Large top banner + 2 to 4 small card widgets below',
    minBanners: 3,
    maxBanners: 5,
    allowedRangeLabel: '3 to 5 banners',
    requiresFixedCount: false,
    recommendedAspect: 'Mixed aspect ratio setup',
    supportedSettings: {
      animation_type: false,
      auto_play: false,
      transition_speed: false,
      gap: true,
      border_radius: true,
      padding_y: true,
      mobile_behavior: true,
    },
  },
  split: {
    name: 'Split Banner Layout',
    description: 'Seamless side-by-side banners (zero gaps)',
    minBanners: 2,
    maxBanners: 2,
    allowedRangeLabel: 'Exactly 2 banners',
    requiresFixedCount: true,
    requiredCount: 2,
    recommendedAspect: '2.4:1 Aspect ratio',
    supportedSettings: {
      animation_type: false,
      auto_play: false,
      transition_speed: false,
      gap: false, // fixed to none in renderer
      border_radius: true,
      padding_y: true,
      mobile_behavior: true,
    },
  },
  strip: {
    name: 'Horizontal Strip Banner',
    description: 'Narrow sticky announcement strip (coupon, app downloads, alerts)',
    minBanners: 1,
    maxBanners: 1,
    allowedRangeLabel: 'Exactly 1 banner',
    requiresFixedCount: true,
    requiredCount: 1,
    recommendedAspect: '24:1 Desktop (Narrow Height)',
    supportedSettings: {
      animation_type: false,
      auto_play: false,
      transition_speed: false,
      gap: false,
      border_radius: true,
      padding_y: true,
      mobile_behavior: false,
    },
  },
};
