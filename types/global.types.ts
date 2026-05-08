/**
 * ============================================================
 * Global Types — Shared utility types
 * ============================================================
 */

/** Next.js page props with params */
export interface PageProps<TParams = Record<string, string>> {
  params: Promise<TParams>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

/** Generic ID param */
export interface IdParam {
  id: string;
}

/** Generic slug param */
export interface SlugParam {
  slug: string;
}

/** Children prop */
export interface LayoutProps {
  children: React.ReactNode;
}

/** Nullable wrapper */
export type Nullable<T> = T | null;
