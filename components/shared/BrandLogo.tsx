/**
 * ============================================================
 * BrandLogo — Reusable MinMart brand logo image component
 * ============================================================
 * Uses the exact brand asset (/images/minmart-logo.jpg, 1024x341)
 * preserving original quality, colors, and 3:1 aspect ratio.
 */

import Image from 'next/image';

export const BRAND_LOGO_SRC = '/images/minmart-logo.jpg';
export const BRAND_LOGO_WIDTH = 1024;
export const BRAND_LOGO_HEIGHT = 341;

export interface BrandLogoProps {
  /** Height / sizing classes (keep `w-auto` to preserve native 3:1 aspect ratio). */
  className?: string;
  /** Use `dark` on dark backgrounds so the logo remains clearly visible. */
  variant?: 'light' | 'dark';
  /** Preload above-the-fold header logo. */
  priority?: boolean;
  /** Accessible alternative text. */
  alt?: string;
}

export function BrandLogo({
  className = 'h-12 w-auto',
  variant = 'light',
  priority = false,
  alt = 'MinMart',
}: BrandLogoProps) {
  const image = (
    <Image
      src={BRAND_LOGO_SRC}
      alt={alt}
      width={BRAND_LOGO_WIDTH}
      height={BRAND_LOGO_HEIGHT}
      priority={priority}
      unoptimized
      className={`block w-auto object-contain select-none ${className}`}
    />
  );

  if (variant === 'dark') {
    return (
      <span className="inline-flex items-center rounded-md bg-white px-2 py-0.5">
        {image}
      </span>
    );
  }

  return image;
}
