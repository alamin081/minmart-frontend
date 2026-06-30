'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { locationApi } from '@/lib/api/location.api';
import { useLocationStore } from '@/stores/location.store';
import { useDetectLocation } from '@/hooks/useLocation';

// ─── Dynamic import — Map is client-only ─────────────────────
const LeafletMap = dynamic(() => import('./LeafletMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[280px] bg-gray-100 rounded-xl flex items-center justify-center animate-pulse">
      <span className="text-gray-400 text-sm">Loading map...</span>
    </div>
  ),
});

// ─── Types ───────────────────────────────────────────────────
interface LocationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type AddressLabel = 'Home' | 'Office' | 'Other';

const LABEL_ICONS: Record<AddressLabel, string> = {
  Home: '🏠',
  Office: '🏢',
  Other: '📍',
};

// ─── Component ───────────────────────────────────────────────
export default function LocationModal({ isOpen, onClose }: LocationModalProps) {
  const locationStore = useLocationStore();

  // Default Dhaka center
  const [mapCenter, setMapCenter] = useState<[number, number]>([23.8103, 90.4125]);
  const [selectedAddress, setSelectedAddress] = useState<Record<string, string | null> | null>(null);
  const [serviceability, setServiceability] = useState<{
    serviceable: boolean;
    warehouse?: { id: number; name: string; distance_km: number };
    estimated_minutes?: string;
    message?: string;
  } | null>(null);
  const [isLoadingGeo, setIsLoadingGeo] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [selectedLabel, setSelectedLabel] = useState<AddressLabel>('Home');

  // Detect location hook
  const { detect, isDetecting, error: detectError } = useDetectLocation();

  // If store already has a location, pre-fill map
  useEffect(() => {
    if (locationStore.latitude && locationStore.longitude) {
      setMapCenter([locationStore.latitude, locationStore.longitude]);
    }
  }, [locationStore.latitude, locationStore.longitude]);

  if (!isOpen) return null;

  // ─── Handle map pin move / click ───────────────────────────
  const handleMapLocationChange = async (lat: number, lng: number) => {
    setIsLoadingGeo(true);
    setGeoError(null);
    try {
      const [geoData, serviceData] = await Promise.all([
        locationApi.reverseGeocode(lat, lng),
        locationApi.checkServiceability(lat, lng),
      ]);
      setSelectedAddress(geoData.data ?? null);
      setServiceability(serviceData.data ?? null);
    } catch {
      setGeoError('Failed to get address details. Please try again.');
    } finally {
      setIsLoadingGeo(false);
    }
  };

  // ─── Handle detect current location ────────────────────────
  const handleDetectLocation = async () => {
    setGeoError(null);
    detect();
    // After detection, update modal state from store
    setTimeout(() => {
      const { latitude, longitude } = useLocationStore.getState();
      if (latitude && longitude) {
        setMapCenter([latitude, longitude]);
        handleMapLocationChange(latitude, longitude);
      }
    }, 3000);
  };

  // ─── Confirm selection ──────────────────────────────────────
  const handleConfirm = () => {
    if (!selectedAddress || !serviceability) return;
    locationStore.setLocation({
      ...selectedAddress,
      latitude: mapCenter[0],
      longitude: mapCenter[1],
      is_location_set: true,
    } as Parameters<typeof locationStore.setLocation>[0]);
    locationStore.setServiceability({
      is_serviceable: serviceability.serviceable,
      nearest_warehouse: serviceability.warehouse ?? null,
      estimated_delivery: serviceability.estimated_minutes ?? null,
    });
    onClose();
  };

  const canConfirm =
    !!selectedAddress && !!serviceability && serviceability.serviceable;

  const errorMsg = detectError || geoError;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div
        className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden"
        style={{ maxHeight: '90vh', overflowY: 'auto' }}
      >
        {/* ── Header ── */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Select Delivery Location</h2>
            <p className="text-xs text-gray-500 mt-0.5">Pin your address on the map</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 transition-colors text-gray-600 font-bold text-lg"
          >
            ✕
          </button>
        </div>

        <div className="px-5 py-4 space-y-4">
          {/* ── Detect Button ── */}
          <button
            onClick={handleDetectLocation}
            disabled={isDetecting}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 border-blue-500 text-blue-600 font-semibold hover:bg-blue-50 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isDetecting ? (
              <>
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Detecting your location...
              </>
            ) : (
              <>
                <span className="text-lg">📍</span>
                Detect My Current Location
              </>
            )}
          </button>

          {/* ── Error message ── */}
          {errorMsg && (
            <p className="text-sm text-red-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              ⚠️ {errorMsg}
            </p>
          )}

          {/* ── Divider ── */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400 font-medium">OR</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          {/* ── Map ── */}
          <div>
            <p className="text-xs text-gray-500 mb-2 text-center">
              🗺️ Click on map or drag the pin to your location
            </p>
            <LeafletMap
              center={mapCenter}
              onLocationChange={handleMapLocationChange}
              zoom={14}
            />
          </div>

          {/* ── Address Section ── */}
          <div className="rounded-xl border border-gray-200 p-3 bg-gray-50 min-h-[64px]">
            {isLoadingGeo ? (
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <svg className="animate-spin h-4 w-4 text-blue-500" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Finding your address...
              </div>
            ) : selectedAddress ? (
              <div>
                <p className="text-sm font-semibold text-gray-800 leading-snug">
                  📍 {selectedAddress.formatted_address ?? 'Address not available'}
                </p>
                {(selectedAddress.area || selectedAddress.district) && (
                  <p className="text-xs text-gray-500 mt-1">
                    {[selectedAddress.area, selectedAddress.district].filter(Boolean).join(', ')}
                  </p>
                )}
              </div>
            ) : (
              <p className="text-sm text-gray-400 text-center pt-2">
                Select a location on the map
              </p>
            )}
          </div>

          {/* ── Serviceability Badge ── */}
          {serviceability && (
            <div
              className={`rounded-xl px-4 py-3 flex items-start gap-3 ${
                serviceability.serviceable
                  ? 'bg-green-50 border border-green-200'
                  : 'bg-red-50 border border-red-200'
              }`}
            >
              <span className="text-lg mt-0.5">
                {serviceability.serviceable ? '✅' : '❌'}
              </span>
              <div>
                {serviceability.serviceable ? (
                  <>
                    <p className="text-sm font-semibold text-green-800">
                      Delivery available — Est. {serviceability.estimated_minutes}
                    </p>
                    {serviceability.warehouse && (
                      <p className="text-xs text-green-600 mt-0.5">
                        {serviceability.warehouse.name} warehouse &bull; {serviceability.warehouse.distance_km} km away
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-sm font-semibold text-red-700">
                    Sorry, delivery is not available in your area yet
                  </p>
                )}
              </div>
            </div>
          )}

          {/* ── Label Selection ── */}
          <div>
            <p className="text-xs text-gray-500 font-medium mb-2">Save as</p>
            <div className="flex gap-2">
              {(Object.keys(LABEL_ICONS) as AddressLabel[]).map((label) => (
                <button
                  key={label}
                  onClick={() => setSelectedLabel(label)}
                  className={`flex-1 py-2 rounded-lg border text-sm font-medium transition-all ${
                    selectedLabel === label
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'
                  }`}
                >
                  {LABEL_ICONS[label]} {label}
                </button>
              ))}
            </div>
          </div>

          {/* ── Confirm Button ── */}
          <button
            onClick={handleConfirm}
            disabled={!canConfirm}
            title={!selectedAddress ? 'Please select a location first' : !serviceability?.serviceable ? 'Delivery not available at this location' : ''}
            className={`w-full py-3.5 rounded-xl font-bold text-base transition-all ${
              canConfirm
                ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700 shadow-lg shadow-green-200'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            {!selectedAddress
              ? 'Select a location on the map'
              : !serviceability?.serviceable
              ? 'Delivery not available here'
              : `✓ Confirm ${selectedLabel} Location`}
          </button>
        </div>
      </div>
    </div>
  );
}
