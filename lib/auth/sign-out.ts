/**
 * ============================================================
 * Sign out (B6)
 * ============================================================
 * Before B6 the header buttons only cleared the local store: the server
 * session and its cookie stayed alive. Both functions here revoke on the
 * server first, then end the session in every tab.
 */

import { authApi } from '@/lib/api/auth.api';
import { endSessionLocally } from './session';

/**
 * This device. The local session ends even if the server call fails
 * (the user asked to leave); `serverConfirmed: false` lets the UI warn
 * that the server-side session may still be live.
 */
export async function signOut(): Promise<{ serverConfirmed: boolean }> {
  let serverConfirmed = true;
  try {
    await authApi.logout();
  } catch {
    serverConfirmed = false;
  }
  endSessionLocally();
  return { serverConfirmed };
}

/**
 * Every device. Throws when the server did not confirm — then nothing is
 * cleared locally, so the user can retry; a failed "sign out everywhere"
 * must never look successful.
 */
export async function signOutEverywhere(): Promise<{ revoked: number }> {
  const result = await authApi.logoutAll();
  endSessionLocally();
  return { revoked: result.revoked };
}
