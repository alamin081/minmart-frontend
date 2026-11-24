import { AxiosError, type AxiosAdapter, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import { vi } from 'vitest';
import apiClient, { __authHttpForTests, __resetRefreshStateForTests } from '@/lib/api/client';
import { __resetBootstrapForTests } from '@/lib/auth/bootstrap';
import { useAuthStore } from '@/stores/auth.store';

export type Reply = { status: number; data?: unknown; headers?: Record<string, string> } | 'network';
export type Handler = (config: InternalAxiosRequestConfig) => Reply | Promise<Reply>;

function toPromise(config: InternalAxiosRequestConfig, reply: Reply): Promise<AxiosResponse> {
  if (reply === 'network') return Promise.reject(new AxiosError('Network Error', 'ERR_NETWORK', config));
  const response = { data: reply.data ?? {}, status: reply.status, statusText: '', headers: reply.headers ?? {}, config } as AxiosResponse;
  if (reply.status >= 200 && reply.status < 300) return Promise.resolve(response);
  return Promise.reject(new AxiosError(`Request failed with status code ${reply.status}`, String(reply.status), config, null, response));
}

/** Route every request (API and /auth/refresh) through `handler`; returns the call log. */
export function fakeServer(handler: Handler) {
  const calls: InternalAxiosRequestConfig[] = [];
  const adapter: AxiosAdapter = async (config) => {
    calls.push(config);
    return toPromise(config, await handler(config));
  };
  apiClient.defaults.adapter = adapter;
  __authHttpForTests.defaults.adapter = adapter;
  return calls;
}

export const ok = (data: unknown): Reply => ({ status: 200, data: { success: true, data } });

/** Stub window.location so redirects can be asserted. */
export function stubLocation(pathname = '/orders') {
  const assign = vi.fn();
  Object.defineProperty(window, 'location', {
    configurable: true,
    writable: true,
    value: { ...window.location, pathname, assign },
  });
  return assign;
}

export function resetAuth() {
  __resetRefreshStateForTests();
  __resetBootstrapForTests();
  useAuthStore.setState({ user: null, access_token: null, status: 'initializing', isAuthenticated: false });
}

export const path = (c: InternalAxiosRequestConfig) => c.url ?? '';
export const header = (c: InternalAxiosRequestConfig, name: string) =>
  (c.headers as unknown as { get?: (n: string) => unknown })?.get?.(name) ?? (c.headers as Record<string, unknown>)?.[name];
