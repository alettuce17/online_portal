import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // 1. Get the token from cookies
  // Adjust 'auth_token' to match the cookie name you set during login
  const token = request.cookies.get('auth_token')?.value; 

  // 2. Define the path the user is trying to access
  const { pathname } = request.nextUrl;

  // 3. Define public paths that don't require authentication
  // These are paths anyone can visit
  const publicPaths = ['/login', '/register', '/verify-email', '/verify-employee', '/api/login', '/api/register'];

  // 4. Define protected paths
  // Any path starting with /dashboard is protected
  const isDashboardPath = pathname.startsWith('/dashboard');

  // Logic:
  
  // A. If trying to access a protected route (e.g., /dashboard) without a token -> Redirect to Login
  if (isDashboardPath && !token) {
    const loginUrl = new URL('/login', request.url);
    // Optional: Pass the original URL as a 'callbackUrl' query param so you can redirect back after login
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // B. If trying to access login/register while ALREADY logged in -> Redirect to Dashboard
  // This prevents logged-in users from seeing the login page again
  if (publicPaths.includes(pathname) && token) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // C. Continue if none of the above conditions met
  return NextResponse.next();
}

// 5. Configure Matcher to run middleware on specific paths
export const config = {
  matcher: [
    // Match all dashboard routes
    '/dashboard/:path*', 
    // Match login and register routes to prevent re-login
    '/login', 
    '/register',
    // You can exclude API routes, static files, etc. by not including them or using negative lookahead regex
  ],
};