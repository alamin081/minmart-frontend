/**
 * ============================================================
 * MinMart API Client — Core Engine v2
 * ============================================================
 * - baseURL: NEXT_PUBLIC_API_URL (/api/v1 — proxied via Next.js rewrites)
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

import { env } from '@/config/env';
import { getStoredAuth, updateStoredTokens, clearStoredAuth } from '@/lib/auth/session';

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
// Axios Instance
// ──────────────────────────────────────────────

const apiClient: AxiosInstance = axios.create({
  baseURL: env.API_BASE_URL,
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
    const auth = getStoredAuth();
    if (auth?.access_token && config.headers) {
      config.headers.Authorization = `Bearer ${auth.access_token}`;
    }

    if (env.IS_DEV) {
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
    if (env.IS_DEV) {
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
    // Skip refresh for auth endpoints — 401 there means invalid credentials, not expired token
    const requestUrl = originalRequest.url || '';
    const isAuthRoute = requestUrl.includes('/auth/login') || 
                        requestUrl.includes('/auth/signup') || 
                        requestUrl.includes('/auth/refresh');

    if (error.response?.status === 401 && !originalRequest._retry && !isAuthRoute) {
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
        const auth = getStoredAuth();
        if (!auth?.refresh_token) {
          throw new Error('No refresh token');
        }

        // Call refresh endpoint with a RAW axios call (bypass interceptors)
        const { data } = await axios.post<RefreshResponse>(
          `${env.API_BASE_URL}/auth/refresh`,
          { refresh_token: auth.refresh_token },
        );

        // Update localStorage directly
        updateStoredTokens(data.access_token, data.refresh_token);

        // Retry original request
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${data.access_token}`;
        }

        processQueue(null, data.access_token);
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        // Force logout
        clearStoredAuth();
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
    const status = error.response?.status || 500;
    const responseData = error.response?.data as Record<string, unknown> | undefined;

    // Log error in dev for debugging
    if (env.IS_DEV) {
      console.error(
        `❌ [API] ${error.config?.method?.toUpperCase()} ${error.config?.url} → ${status}`,
        responseData,
      );
    }

    // Extract message — handle string, array, and nested formats
    let message: string;
    if (status === 401) {
      message = 'Your session expired. Please log in again.';
    } else if (Array.isArray(responseData?.message)) {
      // NestJS validation pipe returns message as string[]
      message = (responseData!.message as string[]).join('. ');
    } else if (typeof responseData?.message === 'string') {
      message = responseData!.message;
    } else {
      message = error.message || 'An unexpected error occurred';
    }

    return { message, status, data: responseData };
  }
  return {
    message: error.message || 'Unknown error',
    status: 500,
    data: null,
  };
}

export default apiClient;
