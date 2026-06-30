/**
 * ============================================================
 * useLocation — Detect & set location hooks
 * ============================================================
 */

'use client';

import { useState } from 'react';
import { locationApi } from '@/lib/api/location.api';
import { useLocationStore } from '@/stores/location.store';

// ─── Hook 1: Detect via Browser Geolocation ─────────────────

export function useDetectLocation() {
  const [isDetecting, setIsDetecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const locationStore = useLocationStore();

  const detect = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      return;
    }

    setIsDetecting(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const [geoData, serviceData] = await Promise.all([
            locationApi.reverseGeocode(latitude, longitude),
            locationApi.checkServiceability(latitude, longitude),
          ]);

          locationStore.setLocation({
            latitude,
            longitude,
            formatted_address: geoData.data?.formatted_address ?? null,
            area: geoData.data?.area ?? null,
            district: geoData.data?.district ?? null,
            division: geoData.data?.division ?? null,
            city: geoData.data?.city ?? null,
            postal_code: geoData.data?.postal_code ?? null,
            is_location_set: true,
          });

          locationStore.setServiceability({
            is_serviceable: serviceData.data?.serviceable ?? false,
            nearest_warehouse: serviceData.data?.warehouse ?? null,
            estimated_delivery: serviceData.data?.estimated_minutes ?? null,
          });

          return { latitude, longitude, geoData, serviceData };
        } catch {
          setError('Could not fetch address details. Please try again.');
        } finally {
          setIsDetecting(false);
        }
      },
      (err) => {
        setIsDetecting(false);
        if (err.code === 1) {
          setError('Please allow location access in your browser settings');
        } else if (err.code === 2) {
          setError('Location unavailable. Please try again.');
        } else {
          setError('Could not get your location. Please try again.');
        }
      },
      { timeout: 10000, maximumAge: 300000 },
    );
  };

  return { detect, isDetecting, error };
}

// ─── Hook 2: Set Manual Location ────────────────────────────

export function useSetManualLocation() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const locationStore = useLocationStore();

  const setManualLocation = async (lat: number, lng: number) => {
    setIsLoading(true);
    setError(null);
    try {
      const [geoData, serviceData] = await Promise.all([
        locationApi.reverseGeocode(lat, lng),
        locationApi.checkServiceability(lat, lng),
      ]);

      locationStore.setLocation({
        latitude: lat,
        longitude: lng,
        formatted_address: geoData.data?.formatted_address ?? null,
        area: geoData.data?.area ?? null,
        district: geoData.data?.district ?? null,
        division: geoData.data?.division ?? null,
        city: geoData.data?.city ?? null,
        postal_code: geoData.data?.postal_code ?? null,
        is_location_set: true,
      });

      locationStore.setServiceability({
        is_serviceable: serviceData.data?.serviceable ?? false,
        nearest_warehouse: serviceData.data?.warehouse ?? null,
        estimated_delivery: serviceData.data?.estimated_minutes ?? null,
      });

      return { geoData, serviceData };
    } catch {
      setError('Failed to set location. Please try again.');
      throw new Error('Location set failed');
    } finally {
      setIsLoading(false);
    }
  };

  return { setManualLocation, isLoading, error };
}
