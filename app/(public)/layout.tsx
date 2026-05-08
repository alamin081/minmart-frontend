/**
 * (public) layout — Storefront shell for all public pages
 */

import { StorefrontShell } from '@/components/layouts/StorefrontShell';

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <StorefrontShell>{children}</StorefrontShell>;
}
