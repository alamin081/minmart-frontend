'use client';

import { useState, useEffect } from 'react';
import { useHomepageLayoutsAdmin, useUpdateHomepageLayout } from '@/hooks/use-homepage-layouts';
import { usePublicBanners } from '@/hooks/use-promo-banners';
import { useRole } from '@/hooks/use-role';
import { LAYOUT_CAPABILITY_MATRIX, LayoutType, LayoutSettings } from '@/types/homepage-layout.types';
import type { PlacementZone } from '@/types/promo-banner.types';
import { PLACEMENT_ZONE_LABELS } from '@/types/promo-banner.types';

export default function HomepageLayoutPage() {
  const { data: configs, isLoading, isError, error, refetch } = useHomepageLayoutsAdmin();
  const updateMutation = useUpdateHomepageLayout();
  const { can } = useRole();

  // Authentication & Permission checks
  const isAuthorized = can('banners:read');
  const canEdit = can('banners:update');

  // Page layout state
  const [selectedZone, setSelectedZone] = useState<PlacementZone>('HERO_TOP');
  const { data: banners, isLoading: isBannersLoading } = usePublicBanners(selectedZone);
  const [formLayout, setFormLayout] = useState<LayoutType>('carousel');
  const [formSettings, setFormSettings] = useState<LayoutSettings>({});
  const [isActive, setIsActive] = useState<boolean>(true);
  const [isDirty, setIsDirty] = useState<boolean>(false);

  // Load selected zone settings into form when configs or selectedZone changes
  useEffect(() => {
    if (configs) {
      const activeConfig = configs.find((c) => c.placement_zone === selectedZone);
      if (activeConfig) {
        setFormLayout(activeConfig.layout_type);
        setFormSettings(activeConfig.settings || {});
        setIsActive(activeConfig.is_active);
        setIsDirty(false);
      }
    }
  }, [configs, selectedZone]);

  // Unsaved changes browser prompt
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = 'You have unsaved layout configurations. Are you sure you want to leave?';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  if (!isAuthorized) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] bg-white rounded-2xl border border-gray-100 p-8 text-center shadow-sm">
        <span className="text-4xl">🛡️</span>
        <h2 className="text-xl font-semibold text-gray-800 mt-4">Access Denied</h2>
        <p className="text-gray-500 max-w-md mt-2">
          You do not have the required permissions (banners:read) to view the homepage layout management dashboard.
        </p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/3" />
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="space-y-3 lg:col-span-1">
            <div className="h-12 bg-gray-200 rounded" />
            <div className="h-12 bg-gray-200 rounded" />
            <div className="h-12 bg-gray-200 rounded" />
          </div>
          <div className="lg:col-span-3 h-96 bg-gray-200 rounded" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] bg-white rounded-2xl border border-red-100 p-8 text-center shadow-sm">
        <span className="text-4xl text-red-500">⚠️</span>
        <h2 className="text-xl font-semibold text-gray-800 mt-4">Failed to load layout configuration</h2>
        <p className="text-red-500 mt-2">{(error as any)?.message || 'An unexpected error occurred'}</p>
        <button
          onClick={() => refetch()}
          className="mt-6 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors text-sm font-medium"
        >
          Retry Load
        </button>
      </div>
    );
  }

  const activeConfig = configs?.find((c) => c.placement_zone === selectedZone);
  const currentCapability = LAYOUT_CAPABILITY_MATRIX[formLayout];

  const bannerCount = banners?.length || 0;

  const getValidationError = (layout: LayoutType, count: number): string | null => {
    switch (layout) {
      case 'carousel':
        if (count < 1) return `Carousel layout in zone "${selectedZone}" requires at least 1 active banner. Currently has ${count}.`;
        break;
      case 'single':
      case 'strip':
        if (count !== 1) return `${layout === 'single' ? 'Single Banner' : 'Horizontal Strip'} layout in zone "${selectedZone}" requires exactly 1 active banner. Currently has ${count}.`;
        break;
      case 'two_column':
      case 'split':
        if (count !== 2) return `${layout === 'two_column' ? 'Two Column' : 'Split Banner'} layout in zone "${selectedZone}" requires exactly 2 active banners. Currently has ${count}.`;
        break;
      case 'hero_side':
        if (count !== 3) return `Hero + Side layout in zone "${selectedZone}" requires exactly 3 active banners. Currently has ${count}.`;
        break;
      case 'grid':
        if (count < 3 || count % 3 !== 0) return `Grid layout in zone "${selectedZone}" requires banner count to be a multiple of 3 (3, 6, 9...). Currently has ${count}.`;
        break;
      case 'hero_cards':
        if (count < 3 || count > 5) return `Hero + Cards layout in zone "${selectedZone}" requires between 3 and 5 active banners. Currently has ${count}.`;
        break;
      default:
        break;
    }
    return null;
  };

  const validationError = getValidationError(formLayout, bannerCount);

  const handleLayoutChange = (type: LayoutType) => {
    setFormLayout(type);
    // Initialize settings with defaults based on capability matrix support
    const cap = LAYOUT_CAPABILITY_MATRIX[type];
    const defaultSettings: LayoutSettings = {};
    if (cap.supportedSettings.auto_play) defaultSettings.auto_play = true;
    if (cap.supportedSettings.transition_speed) defaultSettings.transition_speed = 5000;
    if (cap.supportedSettings.animation_type) defaultSettings.animation_type = 'slide';
    if (cap.supportedSettings.gap) defaultSettings.gap = 'none';
    if (cap.supportedSettings.border_radius) defaultSettings.border_radius = 'rounded-lg';
    if (cap.supportedSettings.padding_y) defaultSettings.padding_y = 'none';
    if (cap.supportedSettings.mobile_behavior) defaultSettings.mobile_behavior = 'stack';

    setFormSettings(defaultSettings);
    setIsDirty(true);
  };

  const handleSettingChange = (key: keyof LayoutSettings, value: any) => {
    setFormSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
    setIsDirty(true);
  };

  const handleReset = () => {
    if (activeConfig) {
      setFormLayout(activeConfig.layout_type);
      setFormSettings(activeConfig.settings || {});
      setIsActive(activeConfig.is_active);
      setIsDirty(false);
    }
  };

  const handleSave = () => {
    if (!activeConfig) return;
    updateMutation.mutate(
      {
        id: activeConfig.id,
        data: {
          layout_type: formLayout,
          is_active: isActive,
          settings: formSettings,
        },
      },
      {
        onSuccess: () => {
          setIsDirty(false);
        },
      },
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Homepage Layout Manager</h1>
        <p className="text-gray-500 text-sm mt-1">
          Configure dynamic templates and grid layouts for each placement zone on the storefront.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left: Zone Selection Tabs */}
        <div className="lg:col-span-1 flex flex-col gap-2">
          <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
            Placement Zones
          </label>
          {(['HERO_TOP', 'HERO_BOTTOM', 'MID_PAGE', 'BOTTOM'] as PlacementZone[]).map((zone) => {
            const config = configs?.find((c) => c.placement_zone === zone);
            const isSelected = selectedZone === zone;
            return (
              <button
                key={zone}
                onClick={() => {
                  if (isDirty && !confirm('You have unsaved changes. Change zone anyway?')) return;
                  setSelectedZone(zone);
                }}
                className={`flex flex-col items-start w-full text-left p-4 rounded-xl border transition-all ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/50 shadow-sm'
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className={`font-semibold text-sm ${isSelected ? 'text-blue-700' : 'text-gray-700'}`}>
                    {PLACEMENT_ZONE_LABELS[zone]}
                  </span>
                  <span
                    className={`inline-block w-2.5 h-2.5 rounded-full ${
                      config?.is_active ? 'bg-green-500' : 'bg-gray-300'
                    }`}
                  />
                </div>
                <span className="text-xs text-gray-400 mt-1 uppercase font-mono">
                  {config?.layout_type || 'default'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right: Layout Config & Preview Form */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Configuration: {PLACEMENT_ZONE_LABELS[selectedZone]}
              </h2>
              <p className="text-xs text-gray-400 mt-0.5 uppercase tracking-wider font-mono">
                Zone Key: {selectedZone}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-600 font-medium cursor-pointer" htmlFor="zone-active">
                Active Zone
              </label>
              <input
                id="zone-active"
                type="checkbox"
                checked={isActive}
                disabled={!canEdit}
                onChange={(e) => {
                  setIsActive(e.target.checked);
                  setIsDirty(true);
                }}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Column: Form Editor Fields */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Layout Type
                </label>
                <select
                  value={formLayout}
                  disabled={!canEdit}
                  onChange={(e) => handleLayoutChange(e.target.value as LayoutType)}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                >
                  {Object.entries(LAYOUT_CAPABILITY_MATRIX).map(([key, cap]) => (
                    <option key={key} value={key as LayoutType}>
                      {cap.name}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-400 mt-2 italic">{currentCapability.description}</p>
              </div>

              {isBannersLoading ? (
                <div className="text-xs text-gray-400 animate-pulse">Checking active banners count...</div>
              ) : validationError ? (
                <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-medium space-y-1 shadow-sm">
                  <div className="flex items-center gap-1.5 font-bold">
                    <span>⚠️</span>
                    <span>Validation Mismatch</span>
                  </div>
                  <p>{validationError}</p>
                </div>
              ) : (
                <div className="p-3.5 bg-emerald-50/70 border border-emerald-100 rounded-xl text-xs text-emerald-700 font-medium space-y-0.5 shadow-sm">
                  <div className="flex items-center gap-1.5 font-bold">
                    <span>✅</span>
                    <span>Validation Passed</span>
                  </div>
                  <p>Banners count satisfies this layout requirements. (Current: {bannerCount} active banner{bannerCount !== 1 ? 's' : ''})</p>
                </div>
              )}

              {/* Dynamic Settings Fields driven by Capability Matrix */}
              {Object.values(currentCapability.supportedSettings).some(Boolean) && (
                <div className="border-t border-gray-100 pt-4 space-y-4">
                  <span className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Layout Parameters
                  </span>

                  {currentCapability.supportedSettings.animation_type && (
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Animation Type</label>
                      <select
                        value={formSettings.animation_type || 'slide'}
                        disabled={!canEdit}
                        onChange={(e) => handleSettingChange('animation_type', e.target.value)}
                        className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                      >
                        <option value="slide">Slide Transition</option>
                        <option value="fade">Fade Cross Dissolve</option>
                        <option value="zoom">Zoom Scaling</option>
                        <option value="none">No Animation</option>
                      </select>
                    </div>
                  )}

                  {currentCapability.supportedSettings.auto_play && (
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        id="autoplay-opt"
                        checked={formSettings.auto_play ?? true}
                        disabled={!canEdit}
                        onChange={(e) => handleSettingChange('auto_play', e.target.checked)}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded"
                      />
                      <label htmlFor="autoplay-opt" className="text-xs text-gray-600 cursor-pointer">
                        Enable Autoplay Loops
                      </label>
                    </div>
                  )}

                  {currentCapability.supportedSettings.transition_speed && (
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">
                        Autoplay Loop Interval (ms)
                      </label>
                      <input
                        type="number"
                        min="500"
                        max="20000"
                        value={formSettings.transition_speed || 5000}
                        disabled={!canEdit || formSettings.auto_play === false}
                        onChange={(e) => handleSettingChange('transition_speed', parseInt(e.target.value))}
                        className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                      />
                      <span className="text-[10px] text-gray-400">Allowed range: 500ms to 20000ms</span>
                    </div>
                  )}

                  {currentCapability.supportedSettings.gap && (
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Grid Item Gap</label>
                      <select
                        value={formSettings.gap || 'none'}
                        disabled={!canEdit}
                        onChange={(e) => handleSettingChange('gap', e.target.value)}
                        className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                      >
                        <option value="none">Zero Gaps</option>
                        <option value="small">Small (8px)</option>
                        <option value="medium">Medium (16px)</option>
                        <option value="large">Large (24px)</option>
                      </select>
                    </div>
                  )}

                  {currentCapability.supportedSettings.border_radius && (
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Border Corners Radius</label>
                      <select
                        value={formSettings.border_radius || 'rounded-lg'}
                        disabled={!canEdit}
                        onChange={(e) => handleSettingChange('border_radius', e.target.value)}
                        className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                      >
                        <option value="none">Flat Corners (0px)</option>
                        <option value="rounded">Rounded Small</option>
                        <option value="rounded-lg">Rounded Medium</option>
                        <option value="rounded-2xl">Rounded Large (2xl)</option>
                        <option value="rounded-full">Fully Circular</option>
                      </select>
                    </div>
                  )}

                  {currentCapability.supportedSettings.padding_y && (
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Vertical Section Padding</label>
                      <select
                        value={formSettings.padding_y || 'none'}
                        disabled={!canEdit}
                        onChange={(e) => handleSettingChange('padding_y', e.target.value)}
                        className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                      >
                        <option value="none">Zero Padding</option>
                        <option value="py-2">Small Padding (py-2)</option>
                        <option value="py-4">Medium Padding (py-4)</option>
                        <option value="py-6">Large Padding (py-6)</option>
                      </select>
                    </div>
                  )}

                  {currentCapability.supportedSettings.mobile_behavior && (
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Mobile Responsiveness Mode</label>
                      <select
                        value={formSettings.mobile_behavior || 'stack'}
                        disabled={!canEdit}
                        onChange={(e) => handleSettingChange('mobile_behavior', e.target.value)}
                        className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                      >
                        <option value="stack">Stack elements vertically (100% width)</option>
                        <option value="scroll">Horizontal Swipe Track</option>
                        <option value="hide_secondary">Hide secondary columns</option>
                      </select>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Column: Visual Layout Config Simulator (ASCII Preview) */}
            <div className="bg-gray-50 rounded-xl p-5 border border-gray-100 flex flex-col justify-between">
              <div className="space-y-4">
                <span className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Layout Parameter Preview
                </span>

                <div className="space-y-2 border-b border-gray-200 pb-3 text-sm">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500">Zone:</span>
                    <span className="font-semibold text-gray-800">{selectedZone}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500">Layout Format:</span>
                    <span className="font-semibold text-gray-800">{currentCapability.name}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500">Banners Allowed:</span>
                    <span className="font-semibold text-gray-800">{currentCapability.allowedRangeLabel}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500">Aspect Ratio:</span>
                    <span className="font-semibold text-gray-800">{currentCapability.recommendedAspect}</span>
                  </div>
                </div>

                {/* ASCII Config visualizer mockup */}
                <div className="space-y-2">
                  <span className="block text-[10px] font-semibold text-gray-400 uppercase">
                    Visual Grid Blueprint
                  </span>

                  {formLayout === 'carousel' && (
                    <div className="border border-dashed border-gray-300 rounded-lg p-6 bg-white text-center text-xs text-gray-500 relative">
                      <div className="absolute left-2 top-1/2 -translate-y-1/2 font-bold text-gray-300">&lt;</div>
                      <span>Carousel Slide Item</span>
                      <div className="mt-2 flex gap-1 justify-center">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
                        <span className="w-1.5 h-1.5 rounded-full bg-gray-200"></span>
                        <span className="w-1.5 h-1.5 rounded-full bg-gray-200"></span>
                      </div>
                      <div className="absolute right-2 top-1/2 -translate-y-1/2 font-bold text-gray-300">&gt;</div>
                    </div>
                  )}

                  {formLayout === 'single' && (
                    <div className="border border-dashed border-gray-300 rounded-lg p-6 bg-white text-center text-xs text-gray-500">
                      <span>Full Width Banner (100% Width)</span>
                    </div>
                  )}

                  {formLayout === 'strip' && (
                    <div className="border border-dashed border-gray-300 rounded-lg p-2 bg-white text-center text-xs text-gray-500">
                      <span>Horizontal Strip Ribbon (60px Height)</span>
                    </div>
                  )}

                  {formLayout === 'grid' && (
                    <div className="grid grid-cols-3 gap-2">
                      <div className="border border-dashed border-gray-300 rounded-lg p-4 bg-white text-center text-[10px] text-gray-400">Card 1</div>
                      <div className="border border-dashed border-gray-300 rounded-lg p-4 bg-white text-center text-[10px] text-gray-400">Card 2</div>
                      <div className="border border-dashed border-gray-300 rounded-lg p-4 bg-white text-center text-[10px] text-gray-400">Card 3</div>
                    </div>
                  )}

                  {(formLayout === 'two_column' || formLayout === 'split') && (
                    <div className={`grid grid-cols-2 ${formLayout === 'split' ? 'gap-0' : 'gap-3'}`}>
                      <div className="border border-dashed border-gray-300 rounded-lg p-5 bg-white text-center text-xs text-gray-400">50% Left</div>
                      <div className="border border-dashed border-gray-300 rounded-lg p-5 bg-white text-center text-xs text-gray-400">50% Right</div>
                    </div>
                  )}

                  {formLayout === 'hero_side' && (
                    <div className="grid grid-cols-3 gap-2">
                      <div className="col-span-2 border border-dashed border-gray-300 rounded-lg p-6 bg-white text-center text-xs text-gray-400">Main Hero</div>
                      <div className="col-span-1 flex flex-col gap-1">
                        <div className="border border-dashed border-gray-300 rounded p-2 bg-white text-center text-[9px] text-gray-400">Side 1</div>
                        <div className="border border-dashed border-gray-300 rounded p-2 bg-white text-center text-[9px] text-gray-400">Side 2</div>
                      </div>
                    </div>
                  )}

                  {formLayout === 'hero_cards' && (
                    <div className="space-y-2">
                      <div className="border border-dashed border-gray-300 rounded-lg p-4 bg-white text-center text-xs text-gray-400">Top Hero Banner</div>
                      <div className="grid grid-cols-3 gap-1">
                        <div className="border border-dashed border-gray-300 rounded p-2 bg-white text-center text-[9px] text-gray-400">Card 1</div>
                        <div className="border border-dashed border-gray-300 rounded p-2 bg-white text-center text-[9px] text-gray-400">Card 2</div>
                        <div className="border border-dashed border-gray-300 rounded p-2 bg-white text-center text-[9px] text-gray-400">Card 3</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Form Action Controls */}
              <div className="flex gap-2 mt-6 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={!isDirty || updateMutation.isPending || !canEdit}
                  className="flex-1 px-4 py-2 border border-gray-200 hover:bg-gray-50 text-gray-600 disabled:opacity-50 text-xs font-semibold rounded-lg transition-all"
                >
                  Reset Defaults
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={!isDirty || updateMutation.isPending || !canEdit || !!validationError || isBannersLoading}
                  className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50 text-xs font-semibold rounded-lg transition-all"
                >
                  {updateMutation.isPending ? 'Saving...' : 'Save Settings'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
