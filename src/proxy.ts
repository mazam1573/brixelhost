import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

const adminPrefix = "/admin";
const clientPrefix = "/client";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAdmin = pathname.startsWith(adminPrefix);
  const isClient = pathname.startsWith(clientPrefix);
  if (!isAdmin && !isClient) return NextResponse.next();

  const token = await getToken({
    req: request,
    secret: process.env.AUTH_SECRET,
  });

  if (!token) {
    const login = new URL("/login", request.url);
    login.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(login);
  }

  const role = String(token.role ?? "CLIENT");
  if (isAdmin && role !== "ADMIN" && role !== "STAFF") {
    return NextResponse.redirect(new URL("/client", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/client/:path*"],
};
