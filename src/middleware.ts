import createIntlMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { locales, defaultLocale } from './i18n';

const intlMiddleware = createIntlMiddleware({
  locales,
  defaultLocale,
  localePrefix: 'as-needed',
});

const protectedRoutes = ['/post', '/my-listings', '/settings', '/messages'];

export default function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  const isProtectedRoute = protectedRoutes.some((route) =>
    locales.some((locale) =>
      pathname === `/${locale}${route}` || pathname === route
    )
  );

  if (isProtectedRoute) {
    const sessionToken = request.cookies.get('authjs.session-token')
      || request.cookies.get('__Secure-authjs.session-token');

    if (!sessionToken) {
      const locale = locales.find(l => pathname.startsWith(`/${l}`)) || defaultLocale;
      const loginUrl = new URL(`/${locale}/login`, request.url);
      loginUrl.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
