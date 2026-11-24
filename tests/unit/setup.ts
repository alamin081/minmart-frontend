import { afterEach, vi } from 'vitest';

// next/navigation is mocked per test where needed; env must not log.
vi.mock('@/config/env', () => ({ env: { API_BASE_URL: '/api/v1', IS_DEV: false } }));

afterEach(() => {
  localStorage.clear();
  document.cookie.split(';').forEach((c) => {
    const name = c.split('=')[0].trim();
    if (name) document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
  });
});
