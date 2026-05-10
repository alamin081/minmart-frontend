/**
 * ============================================================
 * Auth API — Login, Signup, Refresh, Logout, Password Reset
 * ============================================================
 */

import apiClient from './client';
import type { AuthUser } from '@/types/auth.types';
import type { LoginRequest, SignupRequest, AuthResponse, ForgotPasswordRequest, ResetPasswordRequest } from '@/types/auth.types';

// Re-export types for backward compatibility
export type { LoginRequest, SignupRequest, AuthResponse, ForgotPasswordRequest, ResetPasswordRequest };

// ──────────────────────────────────────────────
// API Functions
// ──────────────────────────────────────────────

export const authApi = {
  async login(data: LoginRequest): Promise<AuthResponse> {
    const res = await apiClient.post('/auth/login', {
      phone: data.phone.trim(),
      password: data.password.trim(),
    });
    // Backend wraps response: { success, message, data: { user, access_token, refresh_token } }
    return res.data.data || res.data;
  },

  async signup(data: SignupRequest): Promise<AuthResponse> {
    const res = await apiClient.post('/auth/signup', {
      full_name: data.full_name?.trim(),
      email: data.email?.trim(),
      phone: data.phone.trim(),
      password: data.password.trim(),
      address: data.address?.trim(),
    });
    // Backend wraps response: { success, message, data: { user, access_token, refresh_token } }
    return res.data.data || res.data;
  },

  async refresh(refresh_token: string): Promise<{ access_token: string }> {
    const res = await apiClient.post('/auth/refresh', { refresh_token });
    return res.data.data || res.data;
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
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
