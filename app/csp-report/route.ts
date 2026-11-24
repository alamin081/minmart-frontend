/**
 * ============================================================
 * B7b-1 — CSP violation reports (Report-Only policy)
 * ============================================================
 * Browsers POST here (report-uri: application/csp-report; Reporting
 * API: application/reports+json). Each report is reduced to the
 * directive, the blocked origin (never a full URL: no query strings,
 * tokens or ids) and the page path, and logged as one warning line.
 *
 * Abuse limits — anyone can POST here: bodies over 16 KB are ignored,
 * and at most 60 lines a minute are logged per server process; the
 * rest are counted and summarised once the minute is over. The answer
 * is always 204 with no body.
 */

import { NextRequest } from 'next/server';

const MAX_BODY_BYTES = 16 * 1024;
const MAX_LINES_PER_MINUTE = 60;

let windowStart = 0;
let logged = 0;
let suppressed = 0;

type Raw = Record<string, unknown>;

/** Origin only (scheme://host[:port]) for URLs; CSP keywords (inline, eval, data…) as-is; anything else → 'other'. */
export function safeSource(value: unknown): string {
  if (typeof value !== 'string' || value === '') return 'none';
  if (/^(inline|eval|wasm-eval|trusted-types-[a-z-]+|data|blob|self)$/i.test(value)) return value.toLowerCase();
  try {
    const u = new URL(value);
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.origin : `${u.protocol}`;
  } catch {
    return 'other';
  }
}

export function safePath(value: unknown): string {
  try {
    return typeof value === 'string' ? new URL(value).pathname.slice(0, 200) : '-';
  } catch {
    return '-';
  }
}

/** One summary per report, from either report format. */
export function summarize(body: unknown): Array<{ directive: string; blocked: string; page: string; disposition: string }> {
  const items: Raw[] = [];
  if (Array.isArray(body)) {
    for (const r of body) if (r && typeof r === 'object' && (r as Raw).type === 'csp-violation') items.push(((r as Raw).body ?? {}) as Raw);
  } else if (body && typeof body === 'object' && 'csp-report' in (body as Raw)) {
    const r = (body as Raw)['csp-report'] as Raw;
    items.push({
      effectiveDirective: r['effective-directive'] ?? r['violated-directive'],
      blockedURL: r['blocked-uri'],
      documentURL: r['document-uri'],
      disposition: r.disposition,
    });
  }
  return items.slice(0, 20).map((r) => ({
    directive: String(r.effectiveDirective ?? 'unknown').replace(/[^a-z-]/gi, '').slice(0, 40) || 'unknown',
    blocked: safeSource(r.blockedURL),
    page: safePath(r.documentURL),
    disposition: r.disposition === 'enforce' ? 'enforce' : 'report',
  }));
}

function allowLine(now: number): boolean {
  if (now - windowStart >= 60_000) {
    if (suppressed > 0) console.warn(`[CSP] ${suppressed} more report(s) in the last minute were not logged`);
    windowStart = now;
    logged = 0;
    suppressed = 0;
  }
  if (logged < MAX_LINES_PER_MINUTE) {
    logged++;
    return true;
  }
  suppressed++;
  return false;
}

export async function POST(request: NextRequest): Promise<Response> {
  const declared = Number(request.headers.get('content-length') ?? '0');
  if (declared > MAX_BODY_BYTES) return new Response(null, { status: 204 });
  try {
    const text = await request.text();
    if (text.length <= MAX_BODY_BYTES) {
      for (const r of summarize(JSON.parse(text))) {
        if (allowLine(Date.now())) {
          console.warn(`[CSP] ${r.disposition} ${r.directive} blocked=${r.blocked} page=${r.page}`);
        }
      }
    }
  } catch {
    // malformed report: ignore
  }
  return new Response(null, { status: 204 });
}
