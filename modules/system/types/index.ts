/**
 * System Module Types — Audit, Search, Analytics, Alerts
 */

// ─── Audit Log ────────────────────────────────────
export interface AuditLog {
  id: number;
  user?: { id: number; name: string; email?: string };
  action: string;
  entity_type: string;
  entity_id: number;
  old_values?: Record<string, any>;
  new_values?: Record<string, any>;
  ip_address?: string;
  created_at: string;
}

export interface AuditLogFilters {
  page?: number;
  limit?: number;
  entity_type?: string;
  action?: string;
  user_id?: number;
}

export interface AuditLogResponse {
  data: AuditLog[];
  total: number;
  page: number;
  totalPages: number;
}

// ─── Global Search ────────────────────────────────
export interface SearchResult {
  products: any[];
  variants: any[];
  categories: any[];
  data?: any[];
  total?: number;
  page?: number;
  totalPages?: number;
}

export interface SearchFilters {
  q: string;
  category_id?: number;
  brand_id?: number;
  min_price?: number;
  max_price?: number;
  in_stock?: boolean;
  page?: number;
  limit?: number;
  sort?: 'price_asc' | 'price_desc' | 'rating' | 'newest';
}

// ─── Alert ────────────────────────────────────────
export interface SystemAlert {
  id: string;
  type: 'low_stock' | 'out_of_stock' | 'near_expiry' | 'expired' | 'pending_approval' | 'overdue';
  severity: 'info' | 'warning' | 'critical';
  title: string;
  message: string;
  entity_type?: string;
  entity_id?: number;
  link?: string;
  acknowledged: boolean;
  created_at: string;
}
