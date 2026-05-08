/**
 * ============================================================
 * Root Layout — Minimal shell with providers only
 * ============================================================
 * No Header/Footer here. Each route group manages its own shell.
 */

import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { AppProvider } from '@/providers/app-provider';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'MinMart - Your Online Grocery Store',
  description: 'Shop fresh groceries online with MinMart. Fast delivery, best prices.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gray-50`}>
        <AppProvider>
          {children}
        </AppProvider>
      </body>
    </html>
  );
}
