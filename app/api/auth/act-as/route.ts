import { NextResponse, type NextRequest } from "next/server";
import { AUTH_COOKIE } from "@/lib/auth";
import { getUserById } from "@/lib/users";

// Switch the acting identity (demo RBAC). NextAuth would own this in production.
export async function GET(req: NextRequest) {
  const { searchParams, origin } = new URL(req.url);
  const userId = searchParams.get("u") ?? "";
  const next = searchParams.get("next") || "/dashboard";
  const res = NextResponse.redirect(new URL(next, origin));
  if (getUserById(userId)) {
    res.cookies.set(AUTH_COOKIE, userId, {
      httpOnly: false,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }
  return res;
}
