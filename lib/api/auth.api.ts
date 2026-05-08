/**
 * ============================================================
 * Auth API — Login, Signup, Refresh, Logout, Password Reset
 * ============================================================
 */

import apiClient from './client';
import type { AuthUser } from '@/store/auth.store';

// ──────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────

export interface LoginRequest {
  phone: string;
  password: string;
}

export interface SignupRequest {
  name: string;
  phone: string;
  password: string;
  email?: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  user: AuthUser;
}

export interface ForgotPasswordRequest {
  phone: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

// ──────────────────────────────────────────────
// API Functions
// ──────────────────────────────────────────────

export const authApi = {
  async login(data: LoginRequest): Promise<AuthResponse> {
    const res = await apiClient.post<AuthResponse>('/auth/login', data);
    return res.data;
  },

  async signup(data: SignupRequest): Promise<AuthResponse> {
    const res = await apiClient.post<AuthResponse>('/auth/signup', data);
    return res.data;
  },

  async refresh(refresh_token: string): Promise<{ access_token: string }> {
    const res = await apiClient.post('/auth/refresh', { refresh_token });
    return res.data;
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
  },

  async forgotPassword(data: ForgotPasswordRequest): Promise<{ message: string }> {
    const res = await apiClient.post('/auth/forgot-password', data);
    return res.data;
  },

  async resetPassword(data: ResetPasswordRequest): Promise<{ message: string }> {
    const res = await apiClient.post('/auth/reset-password', data);
    return res.data;
  },
};
