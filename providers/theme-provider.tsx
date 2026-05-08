/**
 * ============================================================
 * Theme Provider — Placeholder for dark mode / theming
 * ============================================================
 */

'use client';

interface ThemeProviderProps {
  children: React.ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  // Future: integrate next-themes or custom theming
  return <>{children}</>;
}
