/**
 * Analytics API — Admin dashboard analytics
 */
import apiClient from './client';
import type { RevenueAnalytics, SalesDataPoint, OrderStatusCount, TopProduct, LowStockProduct, TodayOrdersSummary } from '@/types/global.types';

export const analyticsApi = {
  async getRevenue(): Promise<RevenueAnalytics> {
    const res = await apiClient.get('/admin/analytics/revenue');
    return res.data.data || res.data;
  },

  async getSales(period: 'daily' | 'weekly' | 'monthly' = 'daily'): Promise<SalesDataPoint[]> {
    const res = await apiClient.get('/admin/analytics/sales', { params: { period } });
    return res.data.data || res.data;
  },

  async getOrderStats(): Promise<OrderStatusCount[]> {
    const res = await apiClient.get('/admin/analytics/orders');
    return res.data.data || res.data;
  },

  /** Orders placed in the current Asia/Dhaka business day. */
  async getTodayOrders(): Promise<TodayOrdersSummary> {
    const res = await apiClient.get('/admin/analytics/orders/today');
    return res.data.data || res.data;
  },

  async getLowStock(threshold = 10): Promise<LowStockProduct[]> {
    const res = await apiClient.get('/admin/analytics/low-stock', { params: { threshold } });
    return res.data.data || res.data;
  },

  async getTopProducts(limit = 10): Promise<TopProduct[]> {
    const res = await apiClient.get('/admin/analytics/top-products', { params: { limit } });
    return res.data.data || res.data;
  },
};
