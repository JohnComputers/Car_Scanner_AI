import { NextResponse, type NextRequest } from "next/server";
import { AUTH_COOKIE } from "@/lib/auth";
import { roleForUser } from "@/lib/users";
import { ROLE_RANK } from "@/lib/constants";
import type { Role } from "@/lib/types";

// Route protection — sensitive sections require a minimum role.
const GUARDS: { prefix: string; min: Role }[] = [
  { prefix: "/admin", min: "administrator" },
  { prefix: "/settings", min: "operator" },
];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const guard = GUARDS.find((g) => pathname.startsWith(g.prefix));
  if (!guard) return NextResponse.next();

  const role = roleForUser(req.cookies.get(AUTH_COOKIE)?.value);
  if (ROLE_RANK[role] < ROLE_RANK[guard.min]) {
    const url = req.nextUrl.clone();
    url.pathname = "/403";
    url.searchParams.set("from", pathname);
    url.searchParams.set("need", guard.min);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/settings/:path*"],
};
