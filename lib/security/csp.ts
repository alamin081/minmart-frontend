/**
 * ============================================================
 * B7b-1 — Content-Security-Policy and security headers
 * ============================================================
 *
 * ENFORCED (next.config.ts headers(), every page and asset):
 *   script-src 'self' 'unsafe-inline' — the approved compatibility
 *   baseline: the statically rendered pages carry Next.js's inline
 *   bootstrap scripts without a nonce. Everything else is locked down:
 *   no plugins, no <base> hijack, forms only to this origin, never
 *   framed, images/frames/media only from the verified origins below.
 *   script-src-attr 'none' blocks inline event handlers (onerror=…), so
 *   an injected <img onerror> does not run; an injected <script> block
 *   would still be allowed. The backend sanitizer remains the primary
 *   stored-XSS control.
 *
 * REPORT-ONLY (middleware.ts, a fresh nonce per document request):
 *   script-src 'self' 'nonce-…' 'strict-dynamic' — what enforcement
 *   without 'unsafe-inline' would mean. Reports go to /csp-report.
 *
 * NONCE CSP (after B7b-2): the nonce IS now passed to rendering, so
 * Next's scripts carry it and the strict policy can be enforced with
 * CSP_NONCE_ENFORCE=true (see documentCspHeaders). The price: documents
 * render per request (root layout); /_next/static assets stay static.
 *
 * Origins are the verified ones only (B7b-1 inspection):
 *   images  'self' (relative /uploads etc.), data:, blob: (upload
 *           previews), the S3 bucket in the database, OpenStreetMap
 *           tiles (Leaflet address map; markers are local)
 *   frames  YouTube embeds (FieldRendererComponents VideoEmbed)
 * Not allowed on purpose: picsum.photos (only a mock-upload helper on
 * the verification page), arbitrary "hosted viewer" iframes.
 */

export const S3_ORIGIN = 'https://minmart.s3.ap-south-1.amazonaws.com';
export const OSM_TILES = 'https://*.tile.openstreetmap.org';
export const YOUTUBE = 'https://www.youtube.com';
export const CSP_REPORT_PATH = '/csp-report';

type Directives = Record<string, string[]>;

const serialize = (d: Directives) =>
  Object.entries(d)
    .map(([k, v]) => (v.length ? `${k} ${v.join(' ')}` : k))
    .join('; ');

function common(): Directives {
  return {
    'default-src': ["'self'"],
    'style-src': ["'self'", "'unsafe-inline'"],
    'img-src': ["'self'", 'data:', 'blob:', S3_ORIGIN, OSM_TILES],
    'font-src': ["'self'", 'data:'],
    'connect-src': ["'self'"],
    'media-src': ["'self'", S3_ORIGIN],
    'frame-src': [YOUTUBE],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'frame-ancestors': ["'none'"],
  };
}

/** The enforced policy. `dev` adds what `next dev` needs (eval for fast refresh, HMR websocket). */
export function enforcedCsp(dev = false): string {
  const d = common();
  d['script-src'] = ["'self'", "'unsafe-inline'", ...(dev ? ["'unsafe-eval'"] : [])];
  // B7b-1 fix: inline event-handler attributes (onerror=, onclick=, …) are
  // refused even though inline <script> blocks are still allowed. No page
  // uses one (0 in all 96 prerendered pages; React attaches handlers in
  // JS), and it is exactly what an injected <img onerror> needs.
  d['script-src-attr'] = ["'none'"];
  if (dev) d['connect-src'] = ["'self'", 'ws:', 'wss:'];
  return serialize(d);
}

/** The stricter, nonce-based policy — sent as Report-Only. */
export function reportOnlyCsp(nonce: string): string {
  const d = common();
  d['script-src'] = ["'self'", `'nonce-${nonce}'`, "'strict-dynamic'"];
  d['script-src-attr'] = ["'none'"];
  d['base-uri'] = ["'none'"];
  d['report-uri'] = [CSP_REPORT_PATH];
  d['report-to'] = ['csp'];
  return serialize(d);
}

/** Reporting API endpoint for `report-to csp`. */
export const REPORTING_ENDPOINTS = `csp="${CSP_REPORT_PATH}"`;

/**
 * Nonce CSP stage 2: the strict policy above becomes the ENFORCED one.
 * Read per request at RUNTIME (CSP_NONCE_ENFORCE=true), so turning it on
 * or off is a container env change, not a rebuild. Never in `next dev`:
 * the local workflow keeps the baseline policy.
 */
export function nonceCspEnforced(env: Record<string, string | undefined> = process.env): boolean {
  return env.CSP_NONCE_ENFORCE === 'true' && env.NODE_ENV !== 'development';
}

/**
 * The CSP headers middleware adds to one document response. The nonce is
 * also handed to rendering (middleware → request header), so Next stamps
 * it on every script it emits; the root layout renders per request.
 *   off: strict policy Report-Only; the enforced baseline ('unsafe-inline')
 *        comes from next.config.ts
 *   on:  strict policy enforced (its violations still go to /csp-report);
 *        it replaces the next.config.ts baseline on the response
 *
 * Why the baseline never comes from here: Next copies every middleware
 * RESPONSE header onto the request it renders (resolve-routes.js), so a
 * nonce-less Content-Security-Policy set here would replace the forwarded
 * one and Next would stamp no nonce. Verified in a browser, not assumed.
 */
export function documentCspHeaders(nonce: string, opts: { enforce: boolean }): Record<string, string> {
  const strict = reportOnlyCsp(nonce);
  return opts.enforce
    ? { 'Content-Security-Policy': strict, 'Reporting-Endpoints': REPORTING_ENDPOINTS }
    : { 'Content-Security-Policy-Report-Only': strict, 'Reporting-Endpoints': REPORTING_ENDPOINTS };
}

/** Static security headers for every response (besides the CSP). */
export const SECURITY_HEADERS: Array<{ key: string; value: string }> = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  // geolocation: the address picker (hooks/useLocation.ts) asks for it on this origin.
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(self), payment=(), usb=(), serial=(), bluetooth=(), magnetometer=(), gyroscope=(), accelerometer=(), interest-cohort=()',
  },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
];

/** 128-bit random nonce, base64. Web Crypto: works in the Edge/Node middleware runtime. */
export function newNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
}
