/**
 * ============================================================
 * Cross-tab coordination (06 §3.5)
 * ============================================================
 * - Web Locks: only one tab refreshes at a time; the others wait and then
 *   find a fresh token (or refresh with the now-current cookie).
 *   Without Web Locks the in-tab single-flight still holds and the
 *   server's 15 s grace window keeps concurrent refreshes safe.
 * - BroadcastChannel: the winning tab shares the new access token, and a
 *   logout in one tab signs out every tab immediately.
 * Same-origin only; nothing here is persisted.
 */

import { APP_CONFIG } from '@/config/constants';

export type AuthEvent =
  | { type: 'token-refreshed'; access_token: string }
  | { type: 'logged-out' };

let channel: BroadcastChannel | null | undefined;

function getChannel(): BroadcastChannel | null {
  if (channel !== undefined) return channel;
  channel = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(APP_CONFIG.AUTH_CHANNEL);
  return channel;
}

export function broadcastAuthEvent(event: AuthEvent): void {
  try {
    getChannel()?.postMessage(event);
  } catch {
    /* another tab simply won't hear it; it will learn on its next 401 */
  }
}

/** Subscribe to other tabs' auth events. Returns an unsubscribe function. */
export function onAuthEvent(handler: (event: AuthEvent) => void): () => void {
  const ch = getChannel();
  if (!ch) return () => {};
  const listener = (e: MessageEvent) => {
    const data = e.data as Partial<AuthEvent> | null;
    if (data?.type === 'logged-out') handler({ type: 'logged-out' });
    else if (data?.type === 'token-refreshed' && typeof (data as { access_token?: unknown }).access_token === 'string') {
      handler({ type: 'token-refreshed', access_token: (data as { access_token: string }).access_token });
    }
  };
  ch.addEventListener('message', listener);
  return () => ch.removeEventListener('message', listener);
}

/** Run `fn` holding the cross-tab refresh lock when Web Locks exist; otherwise just run it. */
export async function withRefreshLock<T>(fn: () => Promise<T>): Promise<T> {
  const locks = typeof navigator !== 'undefined' ? (navigator as Navigator & { locks?: LockManager }).locks : undefined;
  if (!locks?.request) return fn();
  return locks.request(APP_CONFIG.AUTH_REFRESH_LOCK, fn) as Promise<T>;
}

/** Test hook: forget the cached channel. */
export function __resetCrossTabForTests(): void {
  channel = undefined;
}
