/**
 * B7b-1 pre-deployment fixes:
 *   1. change-password page uses the backend policy: ≥ 8 characters,
 *      ≤ 72 UTF-8 BYTES (not JavaScript characters);
 *   2. the enforced CSP refuses inline event-handler attributes
 *      (script-src-attr 'none') while script-src stays as it was.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const { replace, push, toast } = vi.hoisted(() => ({
  replace: vi.fn(),
  push: vi.fn(),
  toast: { success: vi.fn(), error: vi.fn() },
}));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace, push }),
  usePathname: () => '/change-password',
}));
vi.mock('react-hot-toast', () => ({ toast, default: toast }));

import ChangePasswordPage from '@/app/(auth)/change-password/page';
import {
  PASSWORD_MAX_BYTES,
  PASSWORD_MIN_LENGTH,
  newPasswordLengthError,
  utf8ByteLength,
} from '@/lib/auth/password-policy';
import { enforcedCsp, reportOnlyCsp } from '@/lib/security/csp';
import { useAuthStore } from '@/stores/auth.store';
import { fakeServer, ok, path, resetAuth } from './helpers';

const BANGLA = 'অ'; // 3 bytes in UTF-8, 1 JS character
const EMOJI = '🔐'; // 4 bytes in UTF-8, 2 JS characters (surrogate pair)

// ═══════════════════════════════════════════════════════════════
describe('password length policy (mirrors the backend)', () => {
  it('same limits as the backend: 8 characters, 72 bytes', () => {
    expect(PASSWORD_MIN_LENGTH).toBe(8);
    expect(PASSWORD_MAX_BYTES).toBe(72);
  });

  it('utf8ByteLength counts bytes, not characters', () => {
    expect(utf8ByteLength('abc')).toBe(3);
    expect(utf8ByteLength(BANGLA)).toBe(3);
    expect(utf8ByteLength(EMOJI)).toBe(4);
    expect(utf8ByteLength('é')).toBe(2);
  });

  it.each([
    ['7 ASCII characters', 'Abc-123', false],
    ['exactly 8 ASCII characters', 'Abcd-123', true],
    ['72 ASCII characters (72 bytes)', 'x'.repeat(72), true],
    ['73 ASCII characters (73 bytes)', 'x'.repeat(73), false],
    ['24 Bangla letters (72 bytes)', BANGLA.repeat(24), true],
    ['25 Bangla letters (75 bytes, only 25 characters)', BANGLA.repeat(25), false],
    ['18 emoji (72 bytes, 36 JS characters)', EMOJI.repeat(18), true],
    ['19 emoji (76 bytes)', EMOJI.repeat(19), false],
    ['mixed: 69 ASCII + 1 Bangla (72 bytes)', 'a'.repeat(69) + BANGLA, true],
    ['mixed: 70 ASCII + 1 Bangla (73 bytes)', 'a'.repeat(70) + BANGLA, false],
    ['2 emoji is 4 JS characters but under 8', EMOJI.repeat(2), false],
    ['4 emoji = 8 JS characters, 16 bytes', EMOJI.repeat(4), true],
  ])('%s → %s', (_label, value, ok) => {
    expect(newPasswordLengthError(value) === null).toBe(ok);
  });

  it('messages match the backend wording', () => {
    expect(newPasswordLengthError('short')).toBe('Password must be at least 8 characters');
    expect(newPasswordLengthError(BANGLA.repeat(25))).toBe(
      'Password must be at most 72 bytes (about 72 letters; fewer for non-Latin text)',
    );
  });
});

// ═══════════════════════════════════════════════════════════════
describe('change-password page', () => {
  const USER = { id: 1, role: 'USER' as const, full_name: 'K', phone: '017' };

  beforeEach(() => {
    resetAuth();
    push.mockReset();
    useAuthStore.getState().login(USER, 'access');
  });
  afterEach(cleanup);

  function fill(current: string, next: string, confirm = next) {
    fireEvent.change(screen.getByLabelText('Current (or temporary) password'), { target: { value: current } });
    fireEvent.change(screen.getByLabelText('New password', { exact: true }), { target: { value: next } });
    fireEvent.change(screen.getByLabelText('Confirm new password'), { target: { value: confirm } });
    fireEvent.click(screen.getByRole('button', { name: 'Change password' }));
  }

  it.each([
    ['7 characters', 'Abc-123', 'New password must be at least 8 characters.'],
    ['25 Bangla letters (75 bytes)', BANGLA.repeat(25), 'New password must be at most 72 bytes'],
    ['73 ASCII characters', 'y'.repeat(73), 'New password must be at most 72 bytes'],
  ])('refuses %s before any request is sent', async (_label, next, message) => {
    const calls = fakeServer(() => ok({ access_token: 'new' }));
    render(<ChangePasswordPage />);
    fill('old-password', next);
    expect((await screen.findByRole('alert')).textContent).toContain(message);
    expect(calls.filter((c) => path(c) === '/auth/change-password')).toHaveLength(0);
  });

  it('accepts 8 characters and a 72-byte multibyte password, and sends them unchanged', async () => {
    for (const next of ['Abcd-123', BANGLA.repeat(24), EMOJI.repeat(18)]) {
      cleanup();
      const calls = fakeServer((c) => (path(c) === '/auth/change-password' ? ok({ access_token: 'new' }) : ok({})));
      render(<ChangePasswordPage />);
      fill('old-password', next);
      await waitFor(() => expect(calls.some((c) => path(c) === '/auth/change-password')).toBe(true));
      const sent = JSON.parse(String(calls.find((c) => path(c) === '/auth/change-password')!.data));
      expect(sent.new_password).toBe(next);
      expect(screen.queryByRole('alert')).toBeNull();
    }
  });

  it('the input allows typing up to 72 (UTF-16 units never exceed UTF-8 bytes)', () => {
    render(<ChangePasswordPage />);
    const input = screen.getByLabelText('New password', { exact: true });
    expect(input.getAttribute('minlength')).toBe('8');
    expect(input.getAttribute('maxlength')).toBe('72');
    // A valid 72-byte emoji password is 36 UTF-16 units — inside maxlength.
    expect(EMOJI.repeat(18).length).toBeLessThanOrEqual(72);
  });

  it('the current-password field has no length cap (old 6-character passwords still work)', () => {
    render(<ChangePasswordPage />);
    expect(screen.getByLabelText('Current (or temporary) password').hasAttribute('maxlength')).toBe(false);
  });

  it('a backend refusal (e.g. common password) is shown as the server wrote it', async () => {
    fakeServer((c) =>
      path(c) === '/auth/change-password'
        ? { status: 400, data: { success: false, message: 'Validation failed', errors: ['This password is too common. Please choose a less predictable one'] } }
        : ok({}),
    );
    render(<ChangePasswordPage />);
    fill('old-password', 'password123');
    expect((await screen.findByRole('alert')).textContent).toContain('This password is too common');
  });
});

// ═══════════════════════════════════════════════════════════════
describe('enforced CSP: inline event handlers refused', () => {
  const directives = (csp: string) =>
    Object.fromEntries(csp.split(';').map((d) => d.trim().split(/\s+/)).map(([k, ...v]) => [k, v]));

  it("script-src-attr 'none' in production and development", () => {
    expect(directives(enforcedCsp(false))['script-src-attr']).toEqual(["'none'"]);
    expect(directives(enforcedCsp(true))['script-src-attr']).toEqual(["'none'"]);
  });

  it('script-src itself is unchanged; no nonce and no strict-dynamic in the enforced policy', () => {
    expect(directives(enforcedCsp(false))['script-src']).toEqual(["'self'", "'unsafe-inline'"]);
    expect(enforcedCsp(false)).not.toMatch(/nonce-|strict-dynamic/);
  });

  it('no other directive was weakened', () => {
    const d = directives(enforcedCsp(false));
    expect(d['object-src']).toEqual(["'none'"]);
    expect(d['frame-ancestors']).toEqual(["'none'"]);
    expect(d['base-uri']).toEqual(["'self'"]);
    expect(d['form-action']).toEqual(["'self'"]);
    expect(d['default-src']).toEqual(["'self'"]);
  });

  it('the Report-Only policy still carries its own script-src-attr none', () => {
    expect(directives(reportOnlyCsp('n'))['script-src-attr']).toEqual(["'none'"]);
  });
});
