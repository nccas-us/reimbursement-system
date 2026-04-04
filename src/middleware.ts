import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const pathname = req.nextUrl.pathname;

    // Finance-only routes
    if (pathname.startsWith("/finance") || pathname.startsWith("/reports")) {
      if (token?.role !== "finance_admin" && token?.role !== "super_admin") {
        return NextResponse.redirect(new URL("/dashboard", req.url));
      }
    }

    // Admin-only routes
    if (pathname.startsWith("/admin")) {
      if (token?.role !== "super_admin") {
        return NextResponse.redirect(new URL("/dashboard", req.url));
      }
    }

    // Approver routes
    if (pathname.startsWith("/approvals")) {
      if (
        token?.role !== "approver" &&
        token?.role !== "finance_admin" &&
        token?.role !== "super_admin"
      ) {
        return NextResponse.redirect(new URL("/dashboard", req.url));
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/requests/:path*",
    "/approvals/:path*",
    "/finance/:path*",
    "/reports/:path*",
    "/admin/:path*",
    "/api/requests/:path*",
    "/api/upload/:path*",
    "/api/users/:path*",
    "/api/reports/:path*",
  ],
};
