import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Routes qui nécessitent une authentification
const protectedRoutes = ['/admin', '/gestionnaire', '/etudiant'];

// Routes publiques (accessibles sans authentification)
const publicRoutes = ['/auth/connexion', '/auth/inscription', '/auth/mot-de-passe-oublie'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Vérifier si c'est une route protégée
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));
  const isPublicRoute = publicRoutes.some(route => pathname.startsWith(route));
  
  // Récupérer le token depuis les cookies (côté serveur)
  // Note: En production, utilisez des cookies HttpOnly pour stocker le token
  const token = request.cookies.get('sgle_access_token')?.value;

  // Si l'utilisateur essaie d'accéder à une route protégée sans token
  if (isProtectedRoute && !token) {
    const url = new URL('/auth/connexion', request.url);
    url.searchParams.set('redirect', pathname);
    return NextResponse.redirect(url);
  }

  // Si l'utilisateur connecté essaie d'accéder aux pages d'auth
  if (isPublicRoute && token) {
    // Rediriger vers le dashboard (on ne peut pas déterminer le rôle ici sans décoder le JWT)
    return NextResponse.redirect(new URL('/etudiant/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (public directory)
     * - api routes
     */
    '/((?!_next/static|_next/image|favicon.ico|public|api).*)',
  ],
};
