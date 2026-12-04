import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import slugLookup from '@/data/slugLookup.json';

const lookup = slugLookup as Record<string, string>;

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const match = pathname.match(/^\/centro\/(\d{8})\/?$/);

  if (match) {
    const id = match[1];
    const canonicalSlug = lookup[id];
    if (canonicalSlug) {
      const targetUrl = new URL(`/centro/${canonicalSlug}`, request.url);
      return NextResponse.redirect(targetUrl, 308);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/centro/:id(\\d{8})'],
};
