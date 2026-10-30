/**
 * ============================================================
 * MinMart API Client — Core Engine v3 (B6)
 * ============================================================
 * - baseURL: NEXT_PUBLIC_API_URL (/api/v1 — same origin via Next rewrites)
 * - Access token from the in-memory Zustand store (never localStorage)
 * - 401 → refresh with the HttpOnly mm_rt cookie + X-CSRF-Token, retry ONCE
 *     · single-flight inside the tab, Web Locks across tabs
 *     · rotated:false (another tab won the race) → one retry with the
 *       now-current cookie
 *     · 400 / 403 from refresh → one retry (re-reading the CSRF cookie)
 *     · 429 → honour Retry-After (short waits are retried once)
 *     · ONLY a 401 from refresh ends the session; anything else leaves
 *       the user signed in and fails just this request
 * - 403 PASSWORD_CHANGE_REQUIRED → /change-password
 * - Normalized error: { message, status, data }
 * ============================================================
 */

import axios, { AxiosError, AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios';

import { env } from '@/config/env';
import { APP_CONFIG } from '@/config/constants';
import { ROUTES } from '@/config/routes';
import { useAuthStore } from '@/stores/auth.store';
import { readCsrfToken } from '@/lib/auth/csrf';
import { broadcastAuthEvent, withRefreshLock } from '@/lib/auth/cross-tab';
import { endSessionLocally } from '@/lib/auth/session';
import { REFRESH_RATE_LIMITED, parseRetryAfter, rateLimitMessage } from '@/lib/api/error-codes';

// ──────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────

export interface ApiError {
  message: string;
  status: number;
  data?: unknown;
  /** B7b-1: from Retry-After on 429 responses. */
  retryAfterSeconds?: number;
}

/** The refresh cookie is gone or the session was revoked: the user is signed out. */
export class SessionEndedError extends Error {
  constructor() {
    super('Session ended');
    this.name = 'SessionEndedError';
  }
}

/** Refresh could not complete right now (network, rate limit, server error). NOT a logout. */
export class RefreshUnavailableError extends Error {
  constructor(
    readonly reason: string,
    readonly retryAfterSeconds?: number,
  ) {
    super(`Refresh unavailable: ${reason}`);
    this.name = 'RefreshUnavailableError';
  }
}

/** { success, message, data: { access_token?, rotated? } } — refresh_token is ignored on the web. */
interface RefreshBody {
  data?: { access_token?: string; rotated?: boolean };
}

export const PASSWORD_CHANGE_REQUIRED = 'PASSWORD_CHANGE_REQUIRED';
/** Longest Retry-After we wait for silently before reporting "try again". */
const MAX_SILENT_RETRY_AFTER_S = 5;
const ROTATED_ELSEWHERE_WAIT_MS = 250;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ──────────────────────────────────────────────
// Axios instances
// ──────────────────────────────────────────────

const apiClient: AxiosInstance = axios.create({
  baseURL: env.API_BASE_URL,
  timeout: APP_CONFIG.API_TIMEOUT_MS,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

/** Bare instance for /auth/refresh: no interceptors, so a 401 here can never loop. */
const authHttp: AxiosInstance = axios.create({
  baseURL: env.API_BASE_URL,
  timeout: APP_CONFIG.API_TIMEOUT_MS,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
});

// ──────────────────────────────────────────────
// Refresh (cookie transport)
// ──────────────────────────────────────────────

function retryAfterSeconds(error: AxiosError): number | undefined {
  return parseRetryAfter(error.response?.headers?.['retry-after']);
}

/**
 * POST /auth/refresh. Cookie transport: no body token, X-CSRF-Token read
 * fresh from mm_csrf. `legacyRefreshToken` is used ONLY by the boot-time
 * migration of a pre-B6 session that has no cookie yet (06 §4).
 */
export async function postRefresh(legacyRefreshToken?: string) {
  const csrf = readCsrfToken();
  return authHttp.post<RefreshBody>(
    '/auth/refresh',
    legacyRefreshToken ? { refresh_token: legacyRefreshToken } : {},
    { headers: csrf ? { [APP_CONFIG.CSRF_HEADER]: csrf } : {} },
  );
}

async function doRefresh(): Promise<string> {
  let retried = false;
  for (;;) {
    try {
      const { data } = await postRefresh();
      const result = data?.data;
      if (result?.rotated === false) {
        // Another tab rotated this cookie moments ago (15 s grace). The
        // browser now holds the new cookie: try once more with it.
        if (!retried) {
          retried = true;
          await sleep(ROTATED_ELSEWHERE_WAIT_MS);
          continue;
        }
        const current = useAuthStore.getState().access_token;
        if (current) return current;
        throw new RefreshUnavailableError('rotated-elsewhere');
      }
      if (!result?.access_token) throw new RefreshUnavailableError('no-access-token');
      useAuthStore.getState().setAccessToken(result.access_token);
      broadcastAuthEvent({ type: 'token-refreshed', access_token: result.access_token });
      return result.access_token;
    } catch (error) {
      if (error instanceof RefreshUnavailableError) throw error;
      if (!axios.isAxiosError(error) || !error.response) throw new RefreshUnavailableError('network');
      const status = error.response.status;
      if (status === 401) throw new SessionEndedError();
      if ((status === 400 || status === 403) && !retried) {
        // 400 AMBIGUOUS_TOKEN_TRANSPORT / 403 CSRF_TOKEN_INVALID: state moved
        // under us (another tab rotated). Re-read the cookie and try once.
        retried = true;
        continue;
      }
      if (status === 429) {
        const wait = retryAfterSeconds(error);
        if (wait !== undefined && wait <= MAX_SILENT_RETRY_AFTER_S && !retried) {
          retried = true;
          await sleep(wait * 1000);
          continue;
        }
        throw new RefreshUnavailableError('rate-limited', wait);
      }
      throw new RefreshUnavailableError(`HTTP ${status}`);
    }
  }
}

let inFlight: Promise<string> | null = null;

/**
 * One refresh per tab at a time (every concurrent caller shares it), and
 * one per browser at a time via Web Locks. A tab that waited on the lock
 * re-checks first: if another tab already broadcast a fresh token, it
 * uses that instead of rotating again.
 */
export function refreshAccessToken(): Promise<string> {
  if (!inFlight) {
    const before = useAuthStore.getState().access_token;
    inFlight = withRefreshLock(async () => {
      const now = useAuthStore.getState().access_token;
      if (now && now !== before) return now;
      return doRefresh();
    }).finally(() => {
      inFlight = null;
    });
  }
  return inFlight;
}

/** Test hooks. */
export function __resetRefreshStateForTests(): void {
  inFlight = null;
}
export const __authHttpForTests = authHttp;

// ──────────────────────────────────────────────
// Redirects
// ──────────────────────────────────────────────

function currentPath(): string {
  return typeof window === 'undefined' ? '' : window.location.pathname;
}

function redirectTo(path: string): void {
  if (typeof window !== 'undefined' && currentPath() !== path.split('?')[0]) {
    window.location.assign(path);
  }
}

function isPasswordChangeRequired(data: unknown): boolean {
  try {
    return JSON.stringify(data ?? '').includes(PASSWORD_CHANGE_REQUIRED);
  } catch {
    return false;
  }
}

// ──────────────────────────────────────────────
// Request Interceptor — attach JWT + dev log
// ──────────────────────────────────────────────

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = useAuthStore.getState().access_token;
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (env.IS_DEV) {
      console.log(`🔹 [API] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
    }
    return config;
  },
  (error: AxiosError) => Promise.reject(normalizeError(error)),
);

// ──────────────────────────────────────────────
// Response Interceptor — 401 refresh + retry ONCE
// ──────────────────────────────────────────────

/** 401 on these means "wrong credentials", not "access token expired". */
const AUTH_ROUTE = /\/auth\/(login|signup|refresh|forgot-password|reset-password)(\?|$)/;

apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    if (env.IS_DEV) {
      console.log(`✅ [API] ${response.config.method?.toUpperCase()} ${response.config.url} → ${response.status}`);
    }
    return response;
  },
  async (error: AxiosError) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;
    const status = error.response?.status;

    // ── Forced password change (B5b): only change-password/logout/me/sessions are allowed ──
    if (status === 403 && isPasswordChangeRequired(error.response?.data)) {
      redirectTo(ROUTES.CHANGE_PASSWORD);
      return Promise.reject(normalizeError(error));
    }

    // ── 401 → refresh once, then retry ──
    if (status === 401 && original && !original._retry && !AUTH_ROUTE.test(original.url || '')) {
      original._retry = true;
      try {
        const token = await refreshAccessToken();
        if (original.headers) original.headers.Authorization = `Bearer ${token}`;
        return apiClient(original);
      } catch (refreshError) {
        if (refreshError instanceof SessionEndedError) {
          endSessionLocally();
          const here = currentPath();
          redirectTo(here && here !== ROUTES.LOGIN ? `${ROUTES.LOGIN}?redirect=${encodeURIComponent(here)}` : ROUTES.LOGIN);
        }
        // Unavailable (network / 429 / 5xx): stay signed in; only this request fails.
        // B7b-1: a rate-limited refresh is reported as such — not as "session expired".
        if (refreshError instanceof RefreshUnavailableError && refreshError.reason === 'rate-limited') {
          return Promise.reject({
            status: 429,
            message: rateLimitMessage(REFRESH_RATE_LIMITED, 429, refreshError.retryAfterSeconds)!,
            data: { message: REFRESH_RATE_LIMITED },
            retryAfterSeconds: refreshError.retryAfterSeconds,
          } satisfies ApiError);
        }
        return Promise.reject(normalizeError(error));
      }
    }

    return Promise.reject(normalizeError(error));
  },
);

// ──────────────────────────────────────────────
// Error Normalizer
// ──────────────────────────────────────────────

function normalizeError(error: AxiosError | Error): ApiError {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status || 500;
    const responseData = error.response?.data as Record<string, unknown> | undefined;

    if (env.IS_DEV) {
      console.error(`❌ [API] ${error.config?.method?.toUpperCase()} ${error.config?.url} → ${status}`, responseData);
    }

    let message: string;
    const retryAfter = status === 429 ? retryAfterSeconds(error) : undefined;
    if (status === 401) {
      message = 'Your session expired. Please log in again.';
    } else if (status === 429) {
      // B7b-1: plain language with the server's wait; never the raw code.
      message = rateLimitMessage(responseData?.message, status, retryAfter)!;
    } else if (Array.isArray(responseData?.message)) {
      // NestJS validation pipe returns message as string[]
      message = (responseData!.message as string[]).join('. ');
    } else if (typeof responseData?.message === 'string') {
      message = responseData!.message;
    } else {
      message = error.message || 'An unexpected error occurred';
    }

    return { message, status, data: responseData, ...(retryAfter !== undefined ? { retryAfterSeconds: retryAfter } : {}) };
  }
  return {
    message: error.message || 'Unknown error',
    status: 500,
    data: null,
  };
}

export default apiClient;
