import { NextResponse, type NextRequest } from 'next/server';

const PROTECTED_PREFIXES = [
  '/dashboard',
  '/my-exams',
  '/my-preparation',
  '/my-tests',
  '/test/',
  '/test-result/',
  '/test-history',
  '/analytics',
  '/leaderboard',
  '/predicted-rank',
  '/daily-targets',
  '/bookmarks',
  '/saved-questions',
  '/my-study-material',
  '/notifications',
  '/profile',
  '/settings',
  '/onboarding',
];

const AUTH_ONLY_PREFIXES = ['/login', '/register'];

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasAccess = request.cookies.has('rh_access');

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(prefix.endsWith('/') ? prefix : `${prefix}/`),
  );

  if (isProtected && !hasAccess) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  if (AUTH_ONLY_PREFIXES.includes(pathname) && hasAccess) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
  ],
};
