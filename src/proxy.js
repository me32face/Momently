import { NextResponse } from 'next/server';

const PROTECTED_PAGE_PREFIXES = ['/dashboard', '/admin', '/edit', '/preview', '/share'];

function hasSessionCookie(request) {
  return request.cookies
    .getAll()
    .some(
      (cookie) =>
        cookie.name === 'authjs.session-token' ||
        cookie.name === '__Secure-authjs.session-token' ||
        cookie.name.startsWith('authjs.session-token.') ||
        cookie.name.startsWith('__Secure-authjs.session-token.')
    );
}

/**
 * Next.js 16 network boundary proxy (replaces middleware.js).
 * - Adds strict noindex and referrer headers for surprise pages and APIs.
 * - Performs only an optimistic redirect for signed-out visitors on protected pages.
 * Full authentication, ownership, and ADMIN_EMAIL checks are strictly enforced
 * inside every route handler and server component.
 */
export function proxy(request) {
  const { pathname, search } = request.nextUrl;

  if (PROTECTED_PAGE_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    if (!hasSessionCookie(request)) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('callbackUrl', `${pathname}${search}`);
      return NextResponse.redirect(loginUrl);
    }
  }

  const response = NextResponse.next();

  if (pathname.startsWith('/s/') || pathname.startsWith('/api/surprise/')) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
    response.headers.set('Referrer-Policy', 'no-referrer');
  }

  if (
    pathname.startsWith('/admin') ||
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/preview') ||
    pathname.startsWith('/edit')
  ) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  }

  return response;
}

export const config = {
  matcher: [
    '/s/:path*',
    '/api/surprise/:path*',
    '/dashboard/:path*',
    '/admin/:path*',
    '/edit/:path*',
    '/preview/:path*',
    '/share/:path*',
  ],
};
