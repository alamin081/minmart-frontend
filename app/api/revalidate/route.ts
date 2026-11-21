import { revalidatePath, revalidateTag } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { timingSafeEqual } from 'crypto';

const SAFE_TAG_RE = /^[a-z0-9_-]{1,80}$/i;
const SAFE_PATH_RE = /^\/[a-z0-9/_-]{0,160}$/i;

function verifySecret(provided: string | null, expected: string): boolean {
  if (!provided) return false;
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

/**
 * On-demand Next.js Data Cache revalidation webhook.
 * Called by NestJS `CacheInvalidationService` when admin mutates public catalog data.
 * Separate from backend Redis B invalidation so both layers stay consistent.
 */
export async function POST(req: NextRequest) {
  const expectedSecret = process.env.REVALIDATE_SECRET;
  if (!expectedSecret) {
    return NextResponse.json(
      { ok: false, error: 'Revalidation webhook not configured' },
      { status: 503 },
    );
  }

  const provided = req.headers.get('x-revalidate-secret');
  if (!verifySecret(provided, expectedSecret)) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  let body: { tags?: unknown; paths?: unknown };
  try {
    body = (await req.json()) as { tags?: unknown; paths?: unknown };
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  const tags = Array.isArray(body.tags)
    ? body.tags.filter((t): t is string => typeof t === 'string' && SAFE_TAG_RE.test(t)).slice(0, 20)
    : [];
  const paths = Array.isArray(body.paths)
    ? body.paths.filter((p): p is string => typeof p === 'string' && SAFE_PATH_RE.test(p)).slice(0, 10)
    : [];

  for (const tag of tags) {
    revalidateTag(tag, { expire: 0 });
  }
  for (const path of paths) {
    revalidatePath(path);
  }

  return NextResponse.json({ ok: true, revalidated: { tags, paths } });
}
