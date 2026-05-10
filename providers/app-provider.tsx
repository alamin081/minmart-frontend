/**
 * ============================================================
 * App Provider — Composes all providers
 * ============================================================
 */

'use client';

import { Toaster } from 'react-hot-toast';
import { QueryProvider } from './query-provider';
import { AuthProvider } from './auth-provider';

interface AppProviderProps {
  children: React.ReactNode;
}

export function AppProvider({ children }: AppProviderProps) {
  return (
    <QueryProvider>
      <AuthProvider>
        {children}
        <Toaster position="top-right" />
      </AuthProvider>
    </QueryProvider>
  );
}
