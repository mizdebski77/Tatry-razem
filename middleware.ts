import { getToken } from "next-auth/jwt"
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

const PROTECTED_PATHS = ["/dashboard", "/profile", "/trips/new"]

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Protect dashboard, profile, new trip
  const isProtected = PROTECTED_PATHS.some((p) => pathname.startsWith(p))
  // Protect all chat routes
  const isChat = pathname.includes("/chat")

  if (isProtected || isChat) {
    const token = await getToken({ req })
    if (!token) {
      const loginUrl = new URL("/login", req.url)
      loginUrl.searchParams.set("callbackUrl", pathname)
      return NextResponse.redirect(loginUrl)
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/profile/:path*",
    "/trips/new",
    "/trips/:id/chat/:path*",
  ],
}
