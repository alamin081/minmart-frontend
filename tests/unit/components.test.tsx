/**
 * B6 — guards never redirect while initializing/unavailable; sign out of
 * all devices: confirm, server first, clear feedback.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach } from 'vitest';

const { replace, push, toast } = vi.hoisted(() => ({
  replace: vi.fn(),
  push: vi.fn(),
  toast: { success: vi.fn(), error: vi.fn() },
}));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace, push }),
  usePathname: () => '/profile/orders',
}));
vi.mock('react-hot-toast', () => ({ toast, default: toast }));

import { AuthGuard } from '@/lib/auth/auth-guard';
import { RoleGuard } from '@/lib/auth/role-guard';
import { SignOutEverywhere } from '@/components/auth/SignOutEverywhere';
import { useAuthStore } from '@/stores/auth.store';
import * as bootstrap from '@/lib/auth/bootstrap';
import { fakeServer, ok, path, resetAuth } from './helpers';

const USER = { id: 1, role: 'USER' as const, full_name: 'K', phone: '017' };

beforeEach(() => {
  resetAuth();
  replace.mockReset();
  push.mockReset();
  toast.success.mockReset();
  toast.error.mockReset();
});
afterEach(cleanup);

describe('AuthGuard', () => {
  it('initializing (a reload of a signed-in tab): loader, NO redirect', () => {
    useAuthStore.setState({ user: USER });
    render(<AuthGuard><p>secret</p></AuthGuard>);
    expect(screen.getByRole('status')).toBeTruthy();
    expect(screen.queryByText('secret')).toBeNull();
    expect(replace).not.toHaveBeenCalled();
  });

  it('unavailable (network / 429): "Try again" — no redirect; the button retries the boot', () => {
    const retry = vi.spyOn(bootstrap, 'bootstrapAuth').mockResolvedValue();
    useAuthStore.getState().setStatus('unavailable');
    render(<AuthGuard><p>secret</p></AuthGuard>);
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(retry).toHaveBeenCalledWith(true);
    expect(replace).not.toHaveBeenCalled();
  });

  it('anonymous: redirect to login with the return path', async () => {
    useAuthStore.getState().logout();
    render(<AuthGuard><p>secret</p></AuthGuard>);
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/login?redirect=%2Fprofile%2Forders'));
  });

  it('authenticated: children', () => {
    useAuthStore.getState().login(USER, 't');
    render(<AuthGuard><p>secret</p></AuthGuard>);
    expect(screen.getByText('secret')).toBeTruthy();
  });

  it('settles from initializing to authenticated without ever redirecting', () => {
    render(<AuthGuard><p>secret</p></AuthGuard>);
    act(() => useAuthStore.getState().login(USER, 't'));
    expect(screen.getByText('secret')).toBeTruthy();
    expect(replace).not.toHaveBeenCalled();
  });
});

describe('RoleGuard', () => {
  it('initializing: no redirect even though the persisted role does not match', () => {
    useAuthStore.setState({ user: USER });
    render(<RoleGuard allowedRoles={['ADMIN']}><p>admin</p></RoleGuard>);
    expect(replace).not.toHaveBeenCalled();
  });

  it('authenticated with the wrong role → /unauthorized; right role → children', async () => {
    useAuthStore.getState().login(USER, 't');
    const { unmount } = render(<RoleGuard allowedRoles={['ADMIN']}><p>admin</p></RoleGuard>);
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/unauthorized'));
    unmount();
    useAuthStore.getState().login({ ...USER, role: 'ADMIN' }, 't');
    render(<RoleGuard allowedRoles={['ADMIN']}><p>admin</p></RoleGuard>);
    expect(screen.getByText('admin')).toBeTruthy();
  });

  it('anonymous → login', async () => {
    useAuthStore.getState().logout();
    render(<RoleGuard allowedRoles={['ADMIN']}><p>admin</p></RoleGuard>);
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/login'));
  });
});

describe('Sign out of all devices', () => {
  beforeEach(() => useAuthStore.getState().login(USER, 't'));

  it('Cancel: nothing is sent', () => {
    const calls = fakeServer(() => ok({}));
    render(<SignOutEverywhere />);
    fireEvent.click(screen.getByRole('button', { name: 'Sign out of all devices' }));
    expect(screen.getByRole('dialog')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(calls).toHaveLength(0);
  });

  it('Confirm: POST /auth/logout-all, success message, signed out here, sent to login', async () => {
    const calls = fakeServer(() => ok({ message: 'Logged out of all devices', revoked: 3 }));
    render(<SignOutEverywhere />);
    fireEvent.click(screen.getByRole('button', { name: 'Sign out of all devices' }));
    fireEvent.click(screen.getByRole('button', { name: 'Yes, sign out everywhere' }));
    await waitFor(() => expect(push).toHaveBeenCalledWith('/login'));
    expect(calls.map(path)).toEqual(['/auth/logout-all']);
    expect(toast.success).toHaveBeenCalledWith(expect.stringContaining('3 sessions'));
    expect(useAuthStore.getState().status).toBe('anonymous');
  });

  it('Server failure: clear error, user STILL signed in, no redirect', async () => {
    fakeServer(() => ({ status: 503, data: { message: 'Logout could not be completed. Please try again.' } }));
    render(<SignOutEverywhere />);
    fireEvent.click(screen.getByRole('button', { name: 'Sign out of all devices' }));
    fireEvent.click(screen.getByRole('button', { name: 'Yes, sign out everywhere' }));
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toMatch(/still signed in/);
    expect(useAuthStore.getState().status).toBe('authenticated');
    expect(push).not.toHaveBeenCalled();
  });
});
