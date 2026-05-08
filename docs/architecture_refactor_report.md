# MinMart Enterprise Architecture Refactor — Complete Report

> **Status:** ✅ Complete | **TypeScript:** 0 errors | **Dev Server:** Running on :4000 | **All pages verified**

---

## Architecture Overview

```mermaid
graph TD
    A["app/ — Routing Layer"] --> B["(auth) Route Group"]
    A --> C["(public) Route Group"]
    A --> D["(dashboard) Route Group"]
    A --> E["Root Pages"]
    
    B --> B1["login / signup / forgot-password / reset-password / verify-otp"]
    C --> C1["products / categories / offers / search / faq / about / contact / location / subscription / payment/*"]
    D --> D1["super-admin / admin / manager / delivery"]
    E --> E1["page.tsx / cart / checkout / profile/* / unauthorized"]
    
    F["config/"] --> G["env / routes / navigation / permissions / constants"]
    H["lib/"] --> I["api/ — Axios Client Brain"]
    H --> J["auth/ — Guards + Session"]
    H --> K["query/ — React Query"]
    H --> L["utils/ — Helpers"]
    
    M["stores/"] --> N["auth / cart / ui / notification"]
    O["hooks/"] --> P["use-auth / use-role / use-cart / use-debounce"]
    Q["providers/"] --> R["app / auth / query / theme"]
    S["components/"] --> T["layouts / navigation / feedback / shared"]
    U["modules/"] --> V["products / categories / admin"]
    W["types/"] --> X["auth / api / product / order / global"]
    Y["constants/"] --> Z["roles / order-status / payment-status"]
```

---

## What Changed — Layer by Layer

### 1. Config Layer (NEW)
| File | Purpose |
|------|---------|
| [env.ts](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/config/env.ts) | Centralized env variable access |
| [routes.ts](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/config/routes.ts) | Single source of truth for ALL routes |
| [navigation.ts](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/config/navigation.ts) | Role-based sidebar navigation config |
| [permissions.ts](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/config/permissions.ts) | RBAC permission matrix (35 permissions) |
| [constants.ts](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/config/constants.ts) | App-wide constants (currency, timeouts) |

### 2. Types Layer (NEW)
| File | Purpose |
|------|---------|
| [auth.types.ts](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/types/auth.types.ts) | UserRole, AuthUser, LoginRequest, etc. |
| [api.types.ts](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/types/api.types.ts) | PaginatedResponse, ApiError, etc. |
| [product.types.ts](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/types/product.types.ts) | Product, ProductFilters, CreateProductRequest |
| [order.types.ts](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/types/order.types.ts) | Order, OrderStatus, OrderItem |
| [global.types.ts](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/types/global.types.ts) | PageProps, LayoutProps, Nullable |

### 3. Constants Layer (NEW)
| File | Purpose |
|------|---------|
| [roles.ts](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/constants/roles.ts) | ROLES map, DASHBOARD_ROLES, ROLE_LABELS |
| [order-status.ts](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/constants/order-status.ts) | Status labels + Tailwind color classes |
| [payment-status.ts](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/constants/payment-status.ts) | Payment status labels + colors |

### 4. Lib Layer (ENHANCED)
| File | Change |
|------|--------|
| [client.ts](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/lib/api/client.ts) | Refactored to use `config/env` + `lib/auth/session` |
| [auth.api.ts](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/lib/api/auth.api.ts) | Updated to use centralized types |
| [auth-guard.tsx](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/lib/auth/auth-guard.tsx) | **NEW** — moved from `guards/` |
| [role-guard.tsx](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/lib/auth/role-guard.tsx) | **NEW** — moved from `guards/` |
| [session.ts](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/lib/auth/session.ts) | **NEW** — token/session utilities |
| [permissions.ts](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/lib/auth/permissions.ts) | **NEW** — permission helpers |
| [query-client.ts](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/lib/query/query-client.ts) | **NEW** — SSR-safe React Query singleton |
| [utils/index.ts](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/lib/utils/index.ts) | **NEW** — cn, formatCurrency, slugify, etc. |

### 5. Stores Layer (MOVED + ENHANCED)
| File | Change |
|------|--------|
| [auth.store.ts](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/stores/auth.store.ts) | Moved from `store/` → `stores/`, uses centralized types |
| [cart.store.ts](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/stores/cart.store.ts) | **NEW** — persistent cart with localStorage |
| [ui.store.ts](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/stores/ui.store.ts) | **NEW** — sidebar, theme, mobile menu |
| [notification.store.ts](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/stores/notification.store.ts) | **NEW** — in-app notification management |

### 6. Hooks Layer (NEW)
| File | Purpose |
|------|---------|
| [use-auth.ts](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/hooks/use-auth.ts) | Computed role booleans + dashboardRoute |
| [use-role.ts](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/hooks/use-role.ts) | hasRole, can(permission), canAny |
| [use-cart.ts](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/hooks/use-cart.ts) | Computed isEmpty, total, itemCount |
| [use-debounce.ts](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/hooks/use-debounce.ts) | Generic debounce for search/filters |

### 7. Providers Layer (NEW)
| File | Purpose |
|------|---------|
| [app-provider.tsx](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/providers/app-provider.tsx) | Composes all providers (Query + Auth) |
| [query-provider.tsx](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/providers/query-provider.tsx) | TanStack React Query provider |
| [auth-provider.tsx](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/providers/auth-provider.tsx) | Zustand hydration handler |
| [theme-provider.tsx](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/providers/theme-provider.tsx) | Placeholder for dark mode |

### 8. Components Layer (NEW)
| File | Purpose |
|------|---------|
| [StorefrontShell.tsx](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/components/layouts/StorefrontShell.tsx) | Header + CategoryBar + Footer wrapper |
| [DashboardShell.tsx](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/components/layouts/DashboardShell.tsx) | Sidebar + Header dashboard wrapper |
| [DashboardSidebar.tsx](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/components/layouts/DashboardSidebar.tsx) | Role-based nav, collapsible, active state |
| [DashboardHeader.tsx](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/components/layouts/DashboardHeader.tsx) | User info + logout |
| [Footer.tsx](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/components/layouts/Footer.tsx) | Site footer |
| [Header.tsx](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/components/navigation/Header.tsx) | Auth-aware header with cart badge |
| [CategoryBar.tsx](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/components/navigation/CategoryBar.tsx) | Category links using ROUTES config |
| [Breadcrumb.tsx](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/components/navigation/Breadcrumb.tsx) | Auto-generated from pathname |
| [StatCard.tsx](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/components/shared/StatCard.tsx) | Reusable dashboard stat card |
| [Spinner.tsx](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/components/feedback/Spinner.tsx) | Loading spinner (sm/md/lg + full-page) |
| [EmptyState.tsx](file:///c:/Users/md_alamin/Desktop/DEV/min_mart/minmart-frontend/components/feedback/EmptyState.tsx) | Empty data placeholder |

### 9. App Routes (RESTRUCTURED)

#### Root Layout — Minimal providers-only
```diff
- Header + CategoryBar + children + Footer (broke dashboard)
+ AppProvider → children only (each route group owns its shell)
```

#### Route Groups
| Group | Layout | Routes |
|-------|--------|--------|
| `(auth)` | Gradient background, no header/footer | `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/verify-otp` |
| `(public)` | StorefrontShell (Header+CategoryBar+Footer) | `/products`, `/products/[id]`, `/categories`, `/categories/[slug]`, `/offers`, `/search`, `/about`, `/contact`, `/faq`, `/location`, `/subscription`, `/payment/*` |
| `(dashboard)` | AuthGuard + DashboardShell | 4 role dashboards × multiple sub-routes |
| Root-level | Various | `/` (homepage), `/cart`, `/checkout`, `/profile/*`, `/unauthorized` |

#### Dashboard Sub-routes Created
- **Super Admin:** analytics, users, admins, settings, audit-logs
- **Admin:** products, categories, orders, inventory, customers, coupons, reviews, reports, notifications
- **Manager:** operations, inventory, deliveries, staff, reports
- **Delivery:** assigned-orders, tracking, earnings, history

### 10. Cleanup
| Action | Details |
|--------|---------|
| Deleted `app/category/` | Replaced by `(public)/categories/` |
| Deleted `app/offer/` | Replaced by `(public)/offers/` |
| Deleted `app/search/` | Replaced by `(public)/search/` |
| Deleted `app/location/` | Replaced by `(public)/location/` |
| Deleted `app/subscription/` | Replaced by `(public)/subscription/` |
| Deleted `app/products/` | Replaced by `(public)/products/` |
| Deleted `app/admin/` | Replaced by `(dashboard)/dashboard/admin/` |
| Deleted `app/middleware.ts` | Moved to root `middleware.ts` |
| Updated `guards/*` | Now re-export from `lib/auth/` (backward compat) |
| Updated `store/auth.store.ts` | Now re-exports from `stores/auth.store.ts` |
| Updated `modules/shared/*` | Now re-export from `components/` |

---

## File Count Summary

| Layer | Files Created | Files Modified | Files Deleted |
|-------|:---:|:---:|:---:|
| Config | 5 | — | — |
| Types | 5 | — | — |
| Constants | 3 | — | — |
| Lib (auth/query/utils) | 6 | 2 | — |
| Stores | 4 | — | — |
| Hooks | 4 | — | — |
| Providers | 4 | — | — |
| Components | 11 | — | — |
| App Routes | 45+ | 6 | 14 |
| Modules | 2 | 3 | — |
| Root | 1 (middleware) | — | — |
| **Total** | **~90** | **~11** | **~14** |

---

## Backward Compatibility

All old import paths continue to work via re-exports:
- `@/store/auth.store` → re-exports from `@/stores/auth.store`
- `@/guards/AuthGuard` → re-exports from `@/lib/auth/auth-guard`
- `@/guards/RoleGuard` → re-exports from `@/lib/auth/role-guard`
- `@/modules/shared/components/Header` → re-exports from `@/components/navigation/Header`
- `@/modules/shared/components/Footer` → re-exports from `@/components/layouts/Footer`

> [!IMPORTANT]
> The `minmart-auth` localStorage key is preserved in the new auth store, so existing user sessions are **not broken**.
