/**
 * ============================================================
 * Signup Page — POST /auth/signup
 * ============================================================
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { authApi } from '@/lib/api';
import { removeLegacyAuthStorage } from '@/lib/auth/session';
import { useAuthStore } from '@/stores/auth.store';
import { ROLE_DASHBOARD_MAP } from '@/config/navigation';
import { ROUTES } from '@/config/routes';
import { getApiErrorMessage, getApiValidationErrors } from '@/lib/utils/error';

export default function SignupPage() {
  const router = useRouter();
  const { login } = useAuthStore();

  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setValidationErrors([]);

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const data = await authApi.signup({
        full_name: form.full_name.trim(),
        phone: form.phone.trim(),
        password: form.password.trim(),
      });

      // B6: access token in memory; refresh token = HttpOnly mm_rt cookie.
      login(data.user, data.access_token);
      removeLegacyAuthStorage();
      const redirectTo = ROLE_DASHBOARD_MAP[data.user.role] || '/';
      router.push(redirectTo);
    } catch (err: unknown) {
      // Extract all validation errors for display
      const errors = getApiValidationErrors(err);
      if (errors.length > 0) {
        setValidationErrors(errors);
      } else {
        setError(getApiErrorMessage(err));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold tracking-wide">
            <span className="text-blue-600">MIN</span>
            <span className="text-red-500">MART</span>
          </h1>
          <p className="text-gray-500 mt-2">Create your account</p>
        </div>

        {/* Single error */}
        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Validation errors list */}
        {validationErrors.length > 0 && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            <ul className="list-disc list-inside space-y-1">
              {validationErrors.map((msg, idx) => (
                <li key={idx}>{msg}</li>
              ))}
            </ul>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <input type="text" name="full_name" value={form.full_name} onChange={handleChange}
              placeholder="Enter your full name" required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
            <input type="tel" name="phone" value={form.phone} onChange={handleChange}
              placeholder="01XXXXXXXXX" required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input type="password" name="password" value={form.password} onChange={handleChange}
              placeholder="Create a password" required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
            <input type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange}
              placeholder="Confirm your password" required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition" />
          </div>

          <button type="submit" disabled={loading}
            className="w-full py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors">
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
                Creating account...
              </span>
            ) : 'Create Account'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-500">
          Already have an account?{' '}
          <Link href={ROUTES.LOGIN} className="text-blue-600 hover:underline font-medium">Sign In</Link>
        </div>
      </div>
    </div>
  );
}
