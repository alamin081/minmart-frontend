/**
 * ============================================================
 * MinMart API Client — Core Engine v2
 * ============================================================
 * - baseURL: NEXT_PUBLIC_API_URL (http://localhost:3000/api/v1)
 * - JWT auto-attach from Zustand auth store
 * - 401 → silent refresh token rotation (retry ONCE)
 * - Normalized error: { message, status, data }
 * - Dev-mode request/response logging
 * ============================================================
 */

import axios, {
  AxiosError,
  AxiosInstance,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios';

// ──────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────

export interface ApiError {
  message: string;
  status: number;
  data?: unknown;
}

interface RefreshResponse {
  access_token: string;
  refresh_token?: string;
}

// ──────────────────────────────────────────────
// Zustand Store Access (non-hook, for interceptors)
// ──────────────────────────────────────────────

function getAuthState() {
  try {
    const raw = typeof window !== 'undefined'
      ? localStorage.getItem('minmart-auth')
      : null;
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.state || null;
  } catch {
    return null;
  }
}

function updateAuthTokens(access_token: string, refresh_token?: string) {
  try {
    if (typeof window === 'undefined') return;
    const raw = localStorage.getItem('minmart-auth');
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed?.state) {
      parsed.state.access_token = access_token;
      if (refresh_token) parsed.state.refresh_token = refresh_token;
      localStorage.setItem('minmart-auth', JSON.stringify(parsed));
    }
  } catch { /* silent */ }
}

function clearAuth() {
  try {
    if (typeof window === 'undefined') return;
    const raw = localStorage.getItem('minmart-auth');
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed?.state) {
      parsed.state = {
        user: null,
        access_token: null,
        refresh_token: null,
        isAuthenticated: false,
      };
      localStorage.setItem('minmart-auth', JSON.stringify(parsed));
    }
  } catch { /* silent */ }
}

// ──────────────────────────────────────────────
// Axios Instance
// ──────────────────────────────────────────────

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1';
const IS_DEV = process.env.NODE_ENV === 'development';

const apiClient: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 15_000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// ──────────────────────────────────────────────
// Request Interceptor — attach JWT + dev log
// ──────────────────────────────────────────────

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const auth = getAuthState();
    if (auth?.access_token && config.headers) {
      config.headers.Authorization = `Bearer ${auth.access_token}`;
    }

    if (IS_DEV) {
      console.log(
        `🔹 [API] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`,
      );
    }

    return config;
  },
  (error: AxiosError) => Promise.reject(normalizeError(error)),
);

// ──────────────────────────────────────────────
// Response Interceptor — 401 refresh + retry ONCE
// ──────────────────────────────────────────────

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

function processQueue(error: unknown, token: string | null) {
  failedQueue.forEach((p) => {
    if (error) {
      p.reject(error);
    } else {
      p.resolve(token);
    }
  });
  failedQueue = [];
}

apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    if (IS_DEV) {
      console.log(
        `✅ [API] ${response.config.method?.toUpperCase()} ${response.config.url} → ${response.status}`,
      );
    }
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    // ── 401 → attempt silent refresh (ONCE) ──
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: (token) => {
              if (originalRequest.headers) {
                originalRequest.headers.Authorization = `Bearer ${token}`;
              }
              resolve(apiClient(originalRequest));
            },
            reject,
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const auth = getAuthState();
        if (!auth?.refresh_token) {
          throw new Error('No refresh token');
        }

        // Call refresh endpoint with a RAW axios call (bypass interceptors)
        const { data } = await axios.post<RefreshResponse>(
          `${BASE_URL}/auth/refresh`,
          { refresh_token: auth.refresh_token },
        );

        // Update localStorage directly
        updateAuthTokens(data.access_token, data.refresh_token);

        // Retry original request
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${data.access_token}`;
        }

        processQueue(null, data.access_token);
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        // Force logout
        clearAuth();
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
        return Promise.reject(normalizeError(refreshError as AxiosError));
      } finally {
        isRefreshing = false;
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
    const responseData = error.response?.data as Record<string, unknown> | undefined;
    return {
      message:
        (responseData?.message as string) ||
        error.message ||
        'An unexpected error occurred',
      status: error.response?.status || 500,
      data: responseData,
    };
  }
  return {
    message: error.message || 'Unknown error',
    status: 500,
    data: null,
  };
}

export default apiClient;
