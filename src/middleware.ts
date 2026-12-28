import { NextResponse, type NextRequest } from 'next/server';

/** Primera barrera: sin cookie de sesión no se entra a /admin ni a /cuenta. La verificación real de rol se hace en el servidor. */
export function middleware(req: NextRequest) {
  const isPrivate = req.nextUrl.pathname.startsWith('/admin') || (req.nextUrl.pathname.startsWith('/cuenta') && !/^\/cuenta\/(ingresar|registro)/.test(req.nextUrl.pathname));
  if (isPrivate && !req.cookies.has('jz_session')) {
    const url = new URL('/cuenta/ingresar', req.url);
    url.searchParams.set('next', req.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}
export const config = { matcher: ['/admin/:path*', '/cuenta/:path*'] };
