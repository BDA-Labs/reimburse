import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

// Checagem rápida e otimista: só procura o cookie de sessão, sem ir ao banco.
// A checagem de verdade acontece no servidor (requireUser / getCurrentUser), perto dos dados.
export function proxy(request: NextRequest) {
  if (!getSessionCookie(request)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/expenses/:path*", "/approvals/:path*", "/payouts/:path*"],
};
