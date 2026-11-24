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
  email?: string | null;
}

/**
 * B6 session lifecycle (06 §3.2):
 *  - initializing: boot refresh in flight — guards wait, never redirect
 *  - authenticated: an access token is in memory
 *  - anonymous: the server said there is no session (401)
 *  - unavailable: the server could not be reached or rate-limited us —
 *    NOT a logout; the UI offers "try again"
 */
export type AuthStatus = 'initializing' | 'authenticated' | 'anonymous' | 'unavailable';

export interface AuthState {
  user: AuthUser | null;
  /** In memory only — never persisted (B6). */
  access_token: string | null;
  status: AuthStatus;
  /** Derived: status === 'authenticated'. Kept for existing consumers. */
  isAuthenticated: boolean;
}

export interface AuthActions {
  setUser: (user: AuthUser) => void;
  setAccessToken: (access_token: string) => void;
  setStatus: (status: AuthStatus) => void;
  login: (user: AuthUser, access_token: string) => void;
  logout: () => void;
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

/**
 * Login/signup response. Before the cutover the server still includes
 * refresh_token in the body for pre-B6 clients; B6 ignores it — the
 * refresh token lives only in the HttpOnly mm_rt cookie.
 */
export interface AuthResponse {
  access_token: string;
  user: AuthUser;
}

export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
}

export interface ForgotPasswordRequest {
  phone: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}
