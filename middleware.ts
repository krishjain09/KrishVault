import { NextRequest, NextResponse } from "next/server";

export function middleware(req: NextRequest) {
  const deviceId = req.cookies.get("kv_device_id");
  const { pathname } = req.nextUrl;

  const isPublicPath = pathname.startsWith("/unlock") || pathname.startsWith("/api/unlock");

  if (!deviceId && !isPublicPath) {
    const url = req.nextUrl.clone();
    url.pathname = "/unlock";
    return NextResponse.redirect(url);
  }

  if (deviceId && pathname.startsWith("/unlock")) {
    const url = req.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|manifest.json|icons).*)"],
};
