/**
 * Location API — Reverse geocode, serviceability, nearest warehouse
 */
import apiClient from './client';

export const locationApi = {
  async reverseGeocode(lat: number, lng: number) {
    const res = await apiClient.post('/location/reverse-geocode', {
      latitude: lat,
      longitude: lng,
    });
    return res.data;
  },

  async checkServiceability(lat: number, lng: number) {
    const res = await apiClient.get('/location/serviceability', {
      params: { lat, lng },
    });
    return res.data;
  },

  async findNearestWarehouse(lat: number, lng: number) {
    const res = await apiClient.get('/location/nearest-warehouse', {
      params: { lat, lng },
    });
    return res.data;
  },
};
