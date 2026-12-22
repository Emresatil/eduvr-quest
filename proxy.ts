import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/lib/auth.config";

const { auth } = NextAuth(authConfig);

export const proxy = auth((req) => {
  const { nextUrl, auth: session } = req;
  const isLoggedIn = Boolean(session?.user);
  const role = session?.user?.role;

  const isPlayerProtected =
    nextUrl.pathname.startsWith("/profile") ||
    nextUrl.pathname.startsWith("/quests") ||
    nextUrl.pathname.startsWith("/certificates");
  const isTeacherRoute = nextUrl.pathname.startsWith("/teacher");
  const isAdminRoute = nextUrl.pathname.startsWith("/admin");
  const isAuthPage =
    nextUrl.pathname.startsWith("/login") ||
    nextUrl.pathname.startsWith("/register");

  if (isAuthPage && isLoggedIn) {
    return NextResponse.redirect(new URL("/profile", nextUrl));
  }

  if (isPlayerProtected && !isLoggedIn) {
    const loginUrl = new URL("/login", nextUrl);
    loginUrl.searchParams.set("callbackUrl", nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isTeacherRoute) {
    if (!isLoggedIn) {
      const loginUrl = new URL("/login", nextUrl);
      loginUrl.searchParams.set("callbackUrl", nextUrl.pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (role !== "TEACHER" && role !== "ADMIN") {
      return NextResponse.redirect(new URL("/profile", nextUrl));
    }
  }

  if (isAdminRoute) {
    if (!isLoggedIn) {
      const loginUrl = new URL("/login", nextUrl);
      loginUrl.searchParams.set("callbackUrl", nextUrl.pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (role !== "ADMIN") {
      return NextResponse.redirect(new URL("/profile", nextUrl));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/profile/:path*",
    "/quests/:path*",
    "/certificates/:path*",
    "/teacher/:path*",
    "/admin/:path*",
    "/login",
    "/register",
  ],
};
