// Protection des espaces par rôle, avant tout rendu : un visiteur non connecté
// est renvoyé vers la connexion, un utilisateur connecté vers son propre espace.
// Chaque page, Server Action et Route Handler revérifie la session côté serveur.
import { NextResponse, type NextRequest } from "next/server"

import { ACCUEIL_ROLE, NOM_COOKIE, ROLES_ESPACE, verifierSession } from "@/lib/jeton"

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  const session = await verifierSession(request.cookies.get(NOM_COOKIE)?.value)

  // Page de connexion : déjà connecté → directement dans son espace
  if (pathname === "/connexion") {
    if (session) return NextResponse.redirect(new URL(ACCUEIL_ROLE[session.role], request.url))
    const reponse = NextResponse.next()
    // Jeton expiré, falsifié ou d'un rôle supprimé : on le supprime
    if (request.cookies.has(NOM_COOKIE)) reponse.cookies.delete(NOM_COOKIE)
    return reponse
  }

  const espace = ROLES_ESPACE.find((e) => pathname === e.prefixe || pathname.startsWith(`${e.prefixe}/`))
  if (!espace) return NextResponse.next()

  if (!session) {
    const url = new URL("/connexion", request.url)
    url.searchParams.set("suivant", pathname + search)
    const reponse = NextResponse.redirect(url)
    // Jeton expiré ou falsifié : on le supprime
    if (request.cookies.has(NOM_COOKIE)) reponse.cookies.delete(NOM_COOKIE)
    return reponse
  }
  if (!espace.roles.includes(session.role)) {
    return NextResponse.redirect(new URL(ACCUEIL_ROLE[session.role], request.url))
  }
  return NextResponse.next()
}

export const config = {
  matcher: ["/connexion", "/admin/:path*", "/moniteur/:path*", "/eleve/:path*"],
}
