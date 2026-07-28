/**
 * FieldRendererComponents — Reusable components for rendering different field types
 * on the storefront product detail page.
 */
'use client';

import React from 'react';
import { Shield, Check, Flag } from 'lucide-react';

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
