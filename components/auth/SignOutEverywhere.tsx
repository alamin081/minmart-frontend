/**
 * ============================================================
 * Sign out of all devices (B6)
 * ============================================================
 * Confirm → POST /auth/logout-all (every session revoked server-side,
 * cookies cleared) → this device is signed out too. If the server does
 * not confirm, nothing is cleared locally and the error is shown, so a
 * failed attempt never looks like a success.
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { signOutEverywhere } from '@/lib/auth/sign-out';
import { ROUTES } from '@/config/routes';

export function SignOutEverywhere() {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async () => {
    setBusy(true);
    setError(null);
    try {
      const { revoked } = await signOutEverywhere();
      toast.success(`Signed out of all devices (${revoked} session${revoked === 1 ? '' : 's'} ended).`);
      router.push(ROUTES.LOGIN);
    } catch (e) {
      const message = (e as { message?: string })?.message || 'Could not sign out of all devices.';
      setError(`${message} You are still signed in — please try again.`);
      setBusy(false);
    }
  };

  return (
    <section className="bg-white rounded-xl shadow-sm border p-6 mt-6" aria-labelledby="sign-out-everywhere-title">
      <h3 id="sign-out-everywhere-title" className="text-lg font-semibold text-gray-800">
        Sign out of all devices
      </h3>
      <p className="text-sm text-gray-500 mt-1">
        Ends every session on every phone, tablet and browser, including this one.
      </p>

      {error && (
        <div role="alert" className="mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      <button
        type="button"
        onClick={() => setConfirming(true)}
        disabled={busy}
        className="mt-4 px-4 py-2 border border-red-300 text-red-600 rounded-lg text-sm font-medium hover:bg-red-50 disabled:opacity-50"
      >
        Sign out of all devices
      </button>

      {confirming && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div role="dialog" aria-modal="true" aria-labelledby="confirm-sign-out-title" className="bg-white rounded-xl shadow-xl p-6 max-w-sm w-full">
            <h4 id="confirm-sign-out-title" className="text-lg font-semibold text-gray-900">
              Sign out everywhere?
            </h4>
            <p className="text-sm text-gray-600 mt-2">
              Every device signed in to your account will be signed out, and you will need to sign in again here.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirming(false)}
                disabled={busy}
                className="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirming(false);
                  void run();
                }}
                disabled={busy}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
              >
                {busy ? 'Signing out…' : 'Yes, sign out everywhere'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
