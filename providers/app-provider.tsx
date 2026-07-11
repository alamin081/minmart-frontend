/**
 * ============================================================
 * App Provider — Composes all providers
 * ============================================================
 */

'use client';

import { Toaster, toast } from 'react-hot-toast';
import { QueryProvider } from './query-provider';
import { AuthProvider } from './auth-provider';

// Intercept "session expired" error globally to change position and duration
if (typeof window !== 'undefined') {
  const originalError = toast.error;
  toast.error = (message, options) => {
    if (typeof message === 'string' && message.toLowerCase().includes('session expired')) {
      return originalError(message, {
        ...options,
        position: 'top-center',
        duration: 3000,
      });
    }
    return originalError(message, options);
  };
}

interface AppProviderProps {
  children: React.ReactNode;
}

export function AppProvider({ children }: AppProviderProps) {
  return (
    <QueryProvider>
      <AuthProvider>
        {children}
        <Toaster position="top-center" />
      </AuthProvider>
    </QueryProvider>
  );
}
