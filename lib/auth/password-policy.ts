/**
 * ============================================================
 * New-password length rules — mirrors the backend (B7b-1)
 * ============================================================
 * Backend: minmart-backend/src/common/validators/password-policy.ts
 *   - at least 8 characters;
 *   - at most 72 BYTES of UTF-8 (bcrypt ignores everything after byte
 *     72) — not 72 JavaScript characters: one Bangla letter is 3 bytes,
 *     one emoji 4.
 * Same limits, same wording, so the form never accepts what the server
 * refuses on length. The server alone checks the common-password list
 * (its message is shown as is); it stays the authority on every rule.
 */

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_BYTES = 72;

export function utf8ByteLength(value: string): number {
  return new TextEncoder().encode(value).length;
}

/** The first length rule a NEW password breaks, or null. */
export function newPasswordLengthError(value: string): string | null {
  if (value.length < PASSWORD_MIN_LENGTH) return `Password must be at least ${PASSWORD_MIN_LENGTH} characters`;
  if (utf8ByteLength(value) > PASSWORD_MAX_BYTES) {
    return `Password must be at most ${PASSWORD_MAX_BYTES} bytes (about ${PASSWORD_MAX_BYTES} letters; fewer for non-Latin text)`;
  }
  return null;
}
