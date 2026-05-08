/**
 * ============================================================
 * MinMart API — Barrel Export
 * ============================================================
 * Usage: import { productApi, authApi, cartApi } from '@/lib/api';
 * ============================================================
 */

export { default as apiClient } from './client';
export type { ApiError } from './client';

export { authApi } from './auth.api';
export type { LoginRequest, SignupRequest, AuthResponse } from './auth.api';

export { productApi } from './product.api';
export type { Product, ProductImage, ProductFilters, CreateProductRequest, PaginatedResponse } from './product.api';

export { orderApi } from './order.api';
export type { Order, OrderItem, OrderStatus, CreateOrderRequest } from './order.api';

export { cartApi } from './cart.api';
export type { Cart, CartItem, AddCartItemRequest } from './cart.api';

export { paymentApi } from './payment.api';
export type { Payment, PaymentInitResponse } from './payment.api';

export { userApi } from './user.api';
export type { User, UserRole } from './user.api';

export { categoryApi } from './category.api';
export type { Category, CreateCategoryRequest } from './category.api';

export { inventoryApi } from './inventory.api';
export type { Inventory } from './inventory.api';

export { deliveryApi } from './delivery.api';
export type { Delivery, DeliveryStatus } from './delivery.api';

export { trackingApi } from './tracking.api';
export type { TrackingPoint, LiveTracking } from './tracking.api';

export { notificationApi } from './notification.api';
export type { Notification } from './notification.api';
