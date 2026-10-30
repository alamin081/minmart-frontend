/**
 * ============================================================
 * Friendly messages for machine error codes (B7b-1)
 * ============================================================
 * The backend answers some refusals with a stable code instead of a
 * sentence (LOGIN_RATE_LIMITED, REFRESH_RATE_LIMITED) plus Retry-After.
 * Those codes must never reach the screen; this maps them — and any
 * other 429 — to plain language with the wait the server announced.
 */

export const LOGIN_RATE_LIMITED = 'LOGIN_RATE_LIMITED';
export const REFRESH_RATE_LIMITED = 'REFRESH_RATE_LIMITED';

/** "in a few seconds" / "in about 8 seconds" / "in about 2 minutes". */
export function describeWait(seconds?: number): string {
  if (seconds === undefined || !Number.isFinite(seconds) || seconds <= 0) return 'in a few seconds';
  const s = Math.ceil(seconds);
  if (s <= 3) return 'in a few seconds';
  if (s < 90) return `in about ${s} seconds`;
  return `in about ${Math.ceil(s / 60)} minutes`;
}

/**
 * Plain-language message for a rate-limit refusal, or null when the
 * error is not one. Never includes the raw code or server internals.
 */
export function rateLimitMessage(code: unknown, status: number | undefined, retryAfterSeconds?: number): string | null {
  const wait = describeWait(retryAfterSeconds);
  if (code === LOGIN_RATE_LIMITED) {
    return `A sign-in for this number is already being checked. Please try again ${wait}.`;
  }
  if (code === REFRESH_RATE_LIMITED) {
    return `Your session is refreshing too often. Please try again ${wait} — you are still signed in.`;
  }
  if (status === 429) {
    return `Too many attempts. Please wait and try again ${wait}.`;
  }
  return null;
}

/** Retry-After (seconds) from a header value, or undefined. HTTP-date form is not used by this API. */
export function parseRetryAfter(raw: unknown): number | undefined {
  const n = Number(Array.isArray(raw) ? raw[0] : raw);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
}
