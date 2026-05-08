/**
 * ============================================================
 * Tracking API — Live Location + History
 * ============================================================
 */

import apiClient from './client';

// ──────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────

export interface TrackingPoint {
  lat: number;
  lng: number;
  timestamp: string;
  status?: string;
}

export interface TrackingUpdate {
  lat: number;
  lng: number;
  status?: string;
}

export interface LiveTracking {
  deliveryId: number;
  currentLocation: TrackingPoint;
  estimatedArrival?: string;
}

// ──────────────────────────────────────────────
// API Functions
// ──────────────────────────────────────────────

export const trackingApi = {
  async updateLocation(deliveryId: number | string, data: TrackingUpdate): Promise<void> {
    await apiClient.post(`/tracking/${deliveryId}/update`, data);
  },

  async getLive(deliveryId: number | string): Promise<LiveTracking> {
    const res = await apiClient.get(`/tracking/${deliveryId}/live`);
    return res.data;
  },

  async getHistory(deliveryId: number | string): Promise<TrackingPoint[]> {
    const res = await apiClient.get(`/tracking/${deliveryId}/history`);
    return res.data;
  },
};
