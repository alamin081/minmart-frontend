/**
 * ============================================================
 * Change Password — POST /auth/change-password (B5/B5b, B6 UI)
 * ============================================================
 * Reached directly, or automatically when the server answers
 * 403 PASSWORD_CHANGE_REQUIRED after an admin-assisted reset. On success
 * the server revokes every session and re-issues one for this device
 * (new access token + new mm_rt cookie); other tabs are told too.
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { authApi } from '@/lib/api';
import { AuthGuard } from '@/lib/auth/auth-guard';
import { broadcastAuthEvent } from '@/lib/auth/cross-tab';
import { useAuthStore } from '@/stores/auth.store';
import { ROLE_DASHBOARD_MAP } from '@/config/navigation';
import { getApiErrorMessage } from '@/lib/utils/error';
import { PASSWORD_MAX_BYTES, PASSWORD_MIN_LENGTH, newPasswordLengthError } from '@/lib/auth/password-policy';

function ChangePasswordForm() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    // B7b-1: the backend policy — 8 characters minimum, 72 UTF-8 bytes maximum.
    const lengthError = newPasswordLengthError(next);
    if (lengthError) {
      setError(`New ${lengthError.charAt(0).toLowerCase()}${lengthError.slice(1)}.`);
      return;
    }
    if (next !== confirm) {
      setError('New passwords do not match.');
      return;
    }
    if (next === current) {
      setError('New password must be different from the current one.');
      return;
    }

    setLoading(true);
    try {
      const { access_token } = await authApi.changePassword({ current_password: current, new_password: next });
      useAuthStore.getState().setAccessToken(access_token);
      broadcastAuthEvent({ type: 'token-refreshed', access_token });
      toast.success('Password changed. Other devices have been signed out.');
      router.push((user && ROLE_DASHBOARD_MAP[user.role]) || '/');
    } catch (err: unknown) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const input =
    'w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition';

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Change your password</h1>
          <p className="text-gray-500 mt-2 text-sm">
            Choose a new password to continue. Every other device will be signed out.
          </p>
        </div>

        {error && (
          <div role="alert" className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div>
            <label htmlFor="current-password" className="block text-sm font-medium text-gray-700 mb-1">
              Current (or temporary) password
            </label>
            <input id="current-password" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} required className={input} />
          </div>
          <div>
            <label htmlFor="new-password" className="block text-sm font-medium text-gray-700 mb-1">
              New password
            </label>
            {/* maxLength counts UTF-16 units, never more than UTF-8 bytes, so it can only
                stop input that the 72-byte check would refuse anyway. */}
            <input id="new-password" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} required minLength={PASSWORD_MIN_LENGTH} maxLength={PASSWORD_MAX_BYTES} className={input} />
          </div>
          <div>
            <label htmlFor="confirm-password" className="block text-sm font-medium text-gray-700 mb-1">
              Confirm new password
            </label>
            <input id="confirm-password" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required className={input} />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Saving…' : 'Change password'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function ChangePasswordPage() {
  return (
    <AuthGuard>
      <ChangePasswordForm />
    </AuthGuard>
  );
}
