import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const url = request.nextUrl;

  // Preserve old Flask upload route by redirecting to blob URLs stored in DB.
  if (url.pathname.startsWith("/uploads/")) {
    return NextResponse.redirect(new URL("/", url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/uploads/:path*"],
};

