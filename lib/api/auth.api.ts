/**
 * ============================================================
 * Auth API — Login, Signup, Logout, Me, Password
 * ============================================================
 * Refresh is not here: lib/api/client.ts owns it (cookie transport,
 * single-flight, cross-tab lock). The web client never sends a refresh
 * token in a body (B6).
 */

import apiClient from './client';
import type {
  AuthUser,
  LoginRequest,
  SignupRequest,
  AuthResponse,
  ChangePasswordRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
} from '@/types/auth.types';

// Re-export types for backward compatibility
export type { LoginRequest, SignupRequest, AuthResponse, ForgotPasswordRequest, ResetPasswordRequest };

/** Strip anything but the access token and user (the body may still carry refresh_token before the cutover). */
function toAuthResponse(raw: { access_token: string; user: AuthUser }): AuthResponse {
  return { access_token: raw.access_token, user: raw.user };
}

// ──────────────────────────────────────────────
// API Functions
// ──────────────────────────────────────────────

export const authApi = {
  async login(data: LoginRequest): Promise<AuthResponse> {
    const res = await apiClient.post('/auth/login', {
      phone: data.phone.trim(),
      password: data.password.trim(),
    });
    // Sets the HttpOnly mm_rt + mm_csrf cookies; body: { success, message, data: { user, access_token, … } }
    return toAuthResponse(res.data.data || res.data);
  },

  async signup(data: SignupRequest): Promise<AuthResponse> {
    const res = await apiClient.post('/auth/signup', {
      full_name: data.full_name?.trim(),
      email: data.email?.trim(),
      phone: data.phone.trim(),
      password: data.password.trim(),
      address: data.address?.trim(),
    });
    return toAuthResponse(res.data.data || res.data);
  },

  /** The signed-in user (6 identity fields, role from the database). */
  async me(): Promise<AuthUser> {
    const res = await apiClient.get('/auth/me');
    return res.data.data || res.data;
  },

  /** Revoke this session server-side and clear the cookies. */
  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
  },

  /** Revoke every session of this user (all devices). */
  async logoutAll(): Promise<{ message: string; revoked: number }> {
    const res = await apiClient.post('/auth/logout-all');
    return res.data.data || res.data;
  },

  /**
   * Change password. On success the server revokes every session and
   * re-issues one for this device (new access token + new cookie).
   */
  async changePassword(data: ChangePasswordRequest): Promise<{ access_token: string }> {
    const res = await apiClient.post('/auth/change-password', data);
    const body = res.data.data || res.data;
    return { access_token: body.access_token };
  },

  async forgotPassword(data: ForgotPasswordRequest): Promise<{ message: string }> {
    const res = await apiClient.post('/auth/forgot-password', data);
    return res.data.data || res.data;
  },

  async resetPassword(data: ResetPasswordRequest): Promise<{ message: string }> {
    const res = await apiClient.post('/auth/reset-password', data);
    return res.data.data || res.data;
  },
};
