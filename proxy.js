import { NextResponse } from "next/server";

const AUTH_COOKIE_NAME = "token";
const AUTH_API_URL = "http://localhost:8080/api/me";

function redirectToAuth(request) {
  return NextResponse.redirect(new URL("/auth", request.url));
}

export async function proxy(request) {
  const token = request.cookies.get(AUTH_COOKIE_NAME);

  if (!token) {
    return redirectToAuth(request);
  }

  try {
    const response = await fetch(AUTH_API_URL, {
      headers: {
        // Server-side fetches do not inherit browser cookies automatically.
        cookie: request.headers.get("cookie") ?? "",
      },
    });

    if (!response.ok) {
      return redirectToAuth(request);
    }

    const user = await response.json();
    if (request.nextUrl.pathname.startsWith("/admin") && user.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", request.url));
    }
  } catch {
    return redirectToAuth(request);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"],
};
