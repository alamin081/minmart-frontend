/**
 * ============================================================
 * Auth Types — Authentication & Authorization
 * ============================================================
 */

export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'MANAGER' | 'DELIVERY_AGENT' | 'USER';

export interface AuthUser {
  id: number;
  role: UserRole;
  full_name: string;
  phone: string;
  email?: string;
}

export interface AuthState {
  user: AuthUser | null;
  access_token: string | null;
  refresh_token: string | null;
  isAuthenticated: boolean;
}

export interface AuthActions {
  setUser: (user: AuthUser) => void;
  setTokens: (access_token: string, refresh_token: string) => void;
  updateToken: (access_token: string) => void;
  logout: () => void;
  login: (user: AuthUser, access_token: string, refresh_token: string) => void;
}

export interface LoginRequest {
  phone: string;
  password: string;
}

export interface SignupRequest {
  full_name: string;
  phone: string;
  password: string;
  email?: string;
  address?: string;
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
