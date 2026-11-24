/**
 * ============================================================
 * API Error Parser — Centralized error message extraction
 * ============================================================
 * Handles all backend error response formats:
 * - Standard: { success: false, message: "..." }
 * - Validation: { success: false, message: "Validation failed", errors: ["msg1", "msg2"] }
 * - Axios fallback
 * ============================================================
 */

import { parseRetryAfter, rateLimitMessage } from '@/lib/api/error-codes';

export interface ParsedApiError {
  message: string;
  errors: string[];
  status: number;
}

/**
 * Extract a human-readable error message from an API error.
 * Works with both normalized ApiError objects and raw Axios errors.
 */
export function getApiErrorMessage(error: any): string {
  // B7b-1: rate-limit refusals carry a machine code (LOGIN_RATE_LIMITED,
  // REFRESH_RATE_LIMITED) — always show plain language with the wait.
  const status: number | undefined = error?.status ?? error?.response?.status;
  const code = error?.data?.message ?? error?.response?.data?.message;
  const retryAfter = error?.retryAfterSeconds ?? parseRetryAfter(error?.response?.headers?.['retry-after']);
  const limited = rateLimitMessage(code, status, retryAfter);
  if (limited) return limited;

  // Handle our normalized ApiError format (from client.ts normalizeError)
  if (error?.data) {
    const data = error.data;

    // Validation errors array (strings)
    if (Array.isArray(data.errors) && data.errors.length > 0) {
      // errors can be strings or objects with .message
      const firstError = data.errors[0];
      if (typeof firstError === 'string') return firstError;
      if (typeof firstError?.message === 'string') return firstError.message;
    }

    // Standard message
    if (typeof data.message === 'string' && data.message !== 'Validation failed') {
      return data.message;
    }

    // Array of messages
    if (Array.isArray(data.message) && data.message.length > 0) {
      return data.message[0];
    }
  }

  // Direct Axios error (error.response.data)
  const response = error?.response?.data;
  if (response) {
    if (Array.isArray(response.errors) && response.errors.length > 0) {
      const firstError = response.errors[0];
      if (typeof firstError === 'string') return firstError;
      if (typeof firstError?.message === 'string') return firstError.message;
    }

    if (typeof response.message === 'string') {
      return response.message;
    }

    if (Array.isArray(response.message) && response.message.length > 0) {
      return response.message[0];
    }
  }

  // Normalized error message
  if (typeof error?.message === 'string') {
    return error.message;
  }

  return 'Something went wrong';
}

/**
 * Parse all validation errors from an API error response.
 * Returns an array of error messages.
 */
export function getApiValidationErrors(error: any): string[] {
  const data = error?.data || error?.response?.data;

  if (!data) return [];

  if (Array.isArray(data.errors)) {
    return data.errors.map((e: any) => {
      if (typeof e === 'string') return e;
      if (typeof e?.message === 'string') return e.message;
      return String(e);
    });
  }

  if (Array.isArray(data.message)) {
    return data.message;
  }

  return [];
}
