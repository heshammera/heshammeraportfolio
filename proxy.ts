import { NextRequest, NextResponse } from "next/server";
export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.set(
    "x-language",
    /^\/(ar|admin)(\/|$)/.test(request.nextUrl.pathname) ? "ar" : "en",
  );
  return NextResponse.next({ request: { headers } });
}
export const config = {
  matcher: ["/", "/ar/:path*", "/projects/:path*", "/cv", "/admin"],
};
