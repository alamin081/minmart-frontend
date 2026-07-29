/**
 * FieldRendererComponents — Reusable components for rendering different field types
 * on the storefront product detail page.
 */
'use client';

import React, { useState } from 'react';
import {
  Shield, Check, Flag, ChevronLeft, ChevronRight,
  Download, FileText, ExternalLink, Box,
} from 'lucide-react';

// ─── Text Row ────────────────────────────────────────────────

export function TextRow({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  if (!label) {
    return (
      <div className="py-2.5 border-b border-gray-50 last:border-0">
        <span className="text-sm text-gray-800">{value}</span>
      </div>
    );
  }
  return (
    <div className="flex items-start py-2.5 border-b border-gray-50 last:border-0">
      <span className="text-sm text-gray-500 w-40 flex-shrink-0 font-medium">{label}</span>
      <span className="text-sm text-gray-800">{value}</span>
    </div>
  );
}

// ─── List Row ────────────────────────────────────────────────

export function ListRow({ label, items }: { label: string; items: string | string[] }) {
  const list = typeof items === 'string'
    ? items.split(/[,\n]/).map((s) => s.trim()).filter(Boolean)
    : items;
  if (!list || list.length === 0) return null;
  return (
    <div className="py-2.5 border-b border-gray-50 last:border-0">
      {label && <span className="text-sm text-gray-500 font-medium block mb-1.5">{label}</span>}
      <ul className="list-disc list-inside space-y-0.5">
        {list.map((item, i) => (
          <li key={i} className="text-sm text-gray-800">{item}</li>
        ))}
      </ul>
    </div>
  );
}

// ─── Badge List ──────────────────────────────────────────────

export function BadgeList({ items }: { items: string[] }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5 py-2">
      {items.map((tag) => (
        <span
          key={tag}
          className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-violet-50 text-violet-600 border border-violet-100"
        >
          {tag}
        </span>
      ))}
    </div>
  );
}

// ─── Rich Text Block ─────────────────────────────────────────

export function RichTextBlock({ label, html }: { label: string; html: string }) {
  if (!html) return null;
  // Check if it looks like plain text (no HTML tags)
  const isPlainText = !/<[^>]+>/.test(html);
  return (
    <div className="py-2.5 border-b border-gray-50 last:border-0">
      {label && <span className="text-sm text-gray-500 font-medium block mb-1.5">{label}</span>}
      {isPlainText ? (
        <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{html}</p>
      ) : (
        <div
          className="text-sm text-gray-700 leading-relaxed prose prose-sm max-w-none"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      )}
    </div>
  );
}

// ─── Key Value Table ─────────────────────────────────────────

export function KeyValueTable({ label, data }: { label: string; data: Record<string, string> }) {
  if (!data || typeof data !== 'object') return null;
  const entries = Object.entries(data).filter(([, v]) => v);
  if (entries.length === 0) return null;
  return (
    <div className="py-2.5 border-b border-gray-50 last:border-0">
      {label && <span className="text-sm text-gray-500 font-medium block mb-2">{label}</span>}
      <div className="bg-gray-50 rounded-xl overflow-hidden border border-gray-100">
        <table className="w-full text-sm">
          <tbody>
            {entries.map(([key, val]) => (
              <tr key={key} className="border-b border-gray-100 last:border-0">
                <td className="px-3 py-2 text-gray-500 font-medium w-36">{key}</td>
                <td className="px-3 py-2 text-gray-800">{val}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Compliance Badge ────────────────────────────────────────

const BADGE_ICONS: Record<string, React.ElementType> = {
  shield: Shield,
  check: Check,
  flag: Flag,
};

export function ComplianceBadge({ label, icon = 'check' }: { label: string; icon?: string }) {
  const Icon = BADGE_ICONS[icon] || Check;
  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-100 text-xs font-semibold">
      <Icon size={14} className="flex-shrink-0" />
      {label}
    </div>
  );
}

// ─── Boolean Row ─────────────────────────────────────────────

export function BooleanRow({ label, value }: { label: string; value: boolean }) {
  if (!label) {
    return (
      <div className="py-2 border-b border-gray-50 last:border-0">
        <span className={`text-sm font-medium ${value ? 'text-emerald-600' : 'text-gray-400'}`}>
          {value ? 'Yes' : 'No'}
        </span>
      </div>
    );
  }
  return (
    <div className="flex items-center py-2 border-b border-gray-50 last:border-0">
      <span className="text-sm text-gray-500 w-40 flex-shrink-0 font-medium">{label}</span>
      <span className={`text-sm font-medium ${value ? 'text-emerald-600' : 'text-gray-400'}`}>
        {value ? 'Yes' : 'No'}
      </span>
    </div>
  );
}

// ─── Video Embed ─────────────────────────────────────────────

export function VideoEmbed({ url }: { url: string }) {
  if (!url) return null;

  // YouTube embed conversion
  const youtubeMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]+)/);
  if (youtubeMatch) {
    return (
      <div className="aspect-video rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
        <iframe
          src={`https://www.youtube.com/embed/${youtubeMatch[1]}`}
          className="w-full h-full"
          allowFullScreen
          loading="lazy"
          title="Product video"
        />
      </div>
    );
  }

  // Generic video
  return (
    <div className="aspect-video rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
      <video src={url} controls className="w-full h-full" />
    </div>
  );
}

// ─── Gallery Carousel ────────────────────────────────────────

export function GalleryCarousel({ images }: { images: string[] }) {
  const [current, setCurrent] = useState(0);
  if (!images || images.length === 0) return null;

  const prev = () => setCurrent((c) => (c > 0 ? c - 1 : images.length - 1));
  const next = () => setCurrent((c) => (c < images.length - 1 ? c + 1 : 0));

  return (
    <div className="py-2">
      {/* Main image */}
      <div className="relative aspect-square rounded-xl overflow-hidden bg-gray-50 border border-gray-200 group">
        <img
          src={images[current]}
          alt={`Product image ${current + 1}`}
          className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
        />
        {images.length > 1 && (
          <>
            <button
              onClick={prev}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 shadow-md flex items-center justify-center text-gray-600 hover:bg-white hover:text-gray-900 transition-all opacity-0 group-hover:opacity-100"
              aria-label="Previous image"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={next}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 shadow-md flex items-center justify-center text-gray-600 hover:bg-white hover:text-gray-900 transition-all opacity-0 group-hover:opacity-100"
              aria-label="Next image"
            >
              <ChevronRight size={16} />
            </button>
            {/* Counter badge */}
            <span className="absolute bottom-3 right-3 text-[10px] font-bold bg-black/60 text-white px-2 py-0.5 rounded-full">
              {current + 1} / {images.length}
            </span>
          </>
        )}
      </div>
      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-2 mt-2 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`flex-shrink-0 w-14 h-14 rounded-lg overflow-hidden border-2 transition-all ${
                i === current
                  ? 'border-violet-500 shadow-sm shadow-violet-100'
                  : 'border-gray-200 opacity-60 hover:opacity-100 hover:border-gray-300'
              }`}
            >
              <img src={img} alt={`Thumb ${i + 1}`} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Price Block ─────────────────────────────────────────────

export function PriceBlock({
  price,
  compareAtPrice,
  currency = '৳',
}: {
  price: number;
  compareAtPrice?: number | null;
  currency?: string;
}) {
  if (price == null) return null;

  const hasDiscount = compareAtPrice && compareAtPrice > price;
  const discountPct = hasDiscount
    ? Math.round(((compareAtPrice - price) / compareAtPrice) * 100)
    : 0;

  return (
    <div className="flex items-baseline gap-3 py-3 border-b border-gray-50 last:border-0">
      <span className="text-2xl font-bold text-gray-900">
        {currency}{Number(price).toLocaleString('en-BD')}
      </span>
      {hasDiscount && (
        <>
          <span className="text-sm text-gray-400 line-through font-medium">
            {currency}{Number(compareAtPrice).toLocaleString('en-BD')}
          </span>
          <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
            {discountPct}% OFF
          </span>
        </>
      )}
    </div>
  );
}

// ─── 3D Model Viewer / Link ──────────────────────────────────

export function Model3DViewer({ url }: { url: string }) {
  if (!url) return null;

  // If it looks like a direct .glb/.gltf file, try model-viewer or iframe
  const isModel = /\.(glb|gltf|usdz)$/i.test(url);

  if (isModel) {
    return (
      <div className="py-2">
        <div className="aspect-square rounded-xl overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200 flex items-center justify-center">
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center gap-3 text-gray-500 hover:text-violet-600 transition-colors group"
          >
            <div className="w-16 h-16 rounded-2xl bg-violet-50 group-hover:bg-violet-100 flex items-center justify-center transition-colors">
              <Box size={28} className="text-violet-500" />
            </div>
            <span className="text-sm font-semibold">View in 3D</span>
            <span className="text-[10px] text-gray-400">Opens 3D model viewer</span>
          </a>
        </div>
      </div>
    );
  }

  // For hosted viewer URLs (Sketchfab, etc.), embed as iframe
  return (
    <div className="py-2">
      <div className="aspect-video rounded-xl overflow-hidden border border-gray-200 bg-gray-50">
        <iframe
          src={url}
          className="w-full h-full"
          allowFullScreen
          loading="lazy"
          title="3D Model Viewer"
        />
      </div>
    </div>
  );
}

// ─── Badge Chip ──────────────────────────────────────────────

export function BadgeChip({
  text,
  color = 'violet',
}: {
  text: string;
  color?: 'violet' | 'emerald' | 'amber' | 'rose' | 'blue';
}) {
  if (!text) return null;

  const colors: Record<string, string> = {
    violet: 'bg-violet-50 text-violet-700 border-violet-200',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
    rose: 'bg-rose-50 text-rose-700 border-rose-200',
    blue: 'bg-blue-50 text-blue-700 border-blue-200',
  };

  return (
    <span
      className={`inline-flex items-center text-xs font-bold px-3 py-1.5 rounded-full border ${
        colors[color] || colors.violet
      }`}
    >
      {text}
    </span>
  );
}

// ─── File Download Link ──────────────────────────────────────

export function FileDownloadLink({
  url,
  filename,
  size,
}: {
  url: string;
  filename?: string;
  size?: string;
}) {
  if (!url) return null;

  const displayName = filename || url.split('/').pop() || 'Download File';

  return (
    <div className="py-2.5 border-b border-gray-50 last:border-0">
      <a
        href={url}
        download
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 hover:bg-gray-100 hover:border-gray-300 transition-all group"
      >
        <div className="w-10 h-10 rounded-lg bg-violet-50 group-hover:bg-violet-100 flex items-center justify-center transition-colors">
          <FileText size={18} className="text-violet-500" />
        </div>
        <div className="flex-1 min-w-0">
          <span className="text-sm font-semibold text-gray-800 truncate block">{displayName}</span>
          {size && <span className="text-[10px] text-gray-400 font-medium">{size}</span>}
        </div>
        <Download size={16} className="text-gray-400 group-hover:text-violet-500 transition-colors flex-shrink-0" />
      </a>
    </div>
  );
}
