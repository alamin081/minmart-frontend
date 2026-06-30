/**
 * ============================================================
 * MinMart Location Store — Zustand + localStorage Persistence
 * ============================================================
 */

'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// ─── Types ───────────────────────────────────────────────────

interface NearestWarehouse {
  id: number;
  name: string;
  distance_km: number;
}

interface LocationState {
  latitude: number | null;
  longitude: number | null;
  formatted_address: string | null;
  area: string | null;
  district: string | null;
  division: string | null;
  city: string | null;
  postal_code: string | null;
  is_serviceable: boolean;
  nearest_warehouse: NearestWarehouse | null;
  estimated_delivery: string | null;
  is_location_set: boolean;
}

interface LocationActions {
  setLocation: (data: Partial<LocationState>) => void;
  setServiceability: (data: {
    is_serviceable: boolean;
    nearest_warehouse: NearestWarehouse | null;
    estimated_delivery: string | null;
  }) => void;
  clearLocation: () => void;
}

// ─── Initial State ───────────────────────────────────────────

const initialState: LocationState = {
  latitude: null,
  longitude: null,
  formatted_address: null,
  area: null,
  district: null,
  division: null,
  city: null,
  postal_code: null,
  is_serviceable: false,
  nearest_warehouse: null,
  estimated_delivery: null,
  is_location_set: false,
};

// ─── Store ───────────────────────────────────────────────────

export const useLocationStore = create<LocationState & LocationActions>()(
  persist(
    (set) => ({
      ...initialState,

      setLocation: (data) =>
        set((state) => ({ ...state, ...data })),

      setServiceability: ({ is_serviceable, nearest_warehouse, estimated_delivery }) =>
        set({ is_serviceable, nearest_warehouse, estimated_delivery }),

      clearLocation: () => set({ ...initialState }),
    }),
    {
      name: 'minmart-location',
      partialize: (state) => ({
        latitude: state.latitude,
        longitude: state.longitude,
        formatted_address: state.formatted_address,
        area: state.area,
        district: state.district,
        division: state.division,
        city: state.city,
        postal_code: state.postal_code,
        is_serviceable: state.is_serviceable,
        nearest_warehouse: state.nearest_warehouse,
        estimated_delivery: state.estimated_delivery,
        is_location_set: state.is_location_set,
      }),
    },
  ),
);
