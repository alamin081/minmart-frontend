/**
 * ============================================================
 * Next.js Middleware — Route redirects & client-IP hygiene
 * ============================================================
 */

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { CSP_REPORT_PATH, documentCspHeaders, newNonce, nonceCspEnforced, reportOnlyCsp } from '@/lib/security/csp';

/**
 * B6 — client IP for /api/* requests forwarded to the backend.
 *
 * Next's rewrite proxy forwards X-Forwarded-For exactly as received, so a
 * caller could type any address there. The backend trusts this hop
 * (TRUSTED_PROXIES), so the header must be correct when it leaves here:
 *
 *  - Via Cloudflare: CF-Connecting-IP is the real client address. Cloudflare
 *    rejects a client-supplied CF-Connecting-IP (verified: 403), so it can
 *    be trusted on requests that arrive through the tunnel. X-Forwarded-For
 *    is replaced by exactly that address.
 *  - Anything else (local browser on 127.0.0.1:4000 — the port is bound to
 *    localhost only): X-Forwarded-For is removed. The backend then records
 *    the proxy's own address instead of an attacker-chosen one.
 *
 * Residual: a process on the host itself could send CF-Connecting-IP to
 * 127.0.0.1:4000 directly. That is the operator's machine, not a remote
 * attacker.
 */
const IPV4 = /^(25[0-5]|2[0-4]\d|1?\d?\d)(\.(25[0-5]|2[0-4]\d|1?\d?\d)){3}$/;
const IPV6 = /^[0-9a-fA-F:]{2,39}$/;

export function sanitizeForwardedFor(headers: Headers): Headers {
  const out = new Headers(headers);
  const cf = headers.get('cf-connecting-ip')?.trim();
  if (cf && (IPV4.test(cf) || (cf.includes(':') && IPV6.test(cf)))) {
    out.set('x-forwarded-for', cf);
  } else {
    out.delete('x-forwarded-for');
  }
  return out;
}

/**
 * Document CSP. A fresh nonce per request is handed to rendering through
 * the REQUEST's content-security-policy header — Next reads the nonce
 * from there and stamps it on every script it emits — and the response
 * gets the matching strict policy: Report-Only (the enforced baseline
 * comes from next.config.ts), or enforced when CSP_NONCE_ENFORCE=true.
 * See lib/security/csp.ts.
 */
function withDocumentCsp(request: NextRequest): NextResponse {
  const nonce = newNonce();
  const forward = new Headers(request.headers);
  forward.set('content-security-policy', reportOnlyCsp(nonce));
  forward.set('x-nonce', nonce);
  const response = NextResponse.next({ request: { headers: forward } });
  for (const [k, v] of Object.entries(documentCspHeaders(nonce, { enforce: nonceCspEnforced() }))) {
    response.headers.set(k, v);
  }
  return response;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/api/')) {
    return NextResponse.next({ request: { headers: sanitizeForwardedFor(request.headers) } });
  }

  if (pathname === CSP_REPORT_PATH) {
    return NextResponse.next();
  }

  // Redirect legacy /category to /categories
  if (pathname === '/category') {
    return NextResponse.redirect(new URL('/categories', request.url));
  }

  // Redirect legacy /offer to /offers
  if (pathname === '/offer') {
    return NextResponse.redirect(new URL('/offers', request.url));
  }

  // Route protection is client-side (AuthGuard/RoleGuard) and, authoritatively,
  // on the backend for every API call.
  return withDocumentCsp(request);
}

export const config = {
  matcher: [
    // All routes except static assets — /api/* included (B6: X-Forwarded-For hygiene)
    '/((?!_next|favicon.ico|placeholder.png).*)',
  ],
};
