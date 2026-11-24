/**
 * Query Key Factory — analytics
 *
 * Nested under a single root so an order mutation can invalidate every
 * analytics figure with one `['analytics']` call.
 */
export const analyticsKeys = {
  all: ['analytics'] as const,
  revenue: () => [...analyticsKeys.all, 'revenue'] as const,
  orderStatusCounts: () => [...analyticsKeys.all, 'orderStatusCounts'] as const,
  ordersToday: () => [...analyticsKeys.all, 'ordersToday'] as const,
};
