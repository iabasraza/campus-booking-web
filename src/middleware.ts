import { getToken } from 'next-auth/jwt'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(req: NextRequest) {
  // Keep the caller's correlation id if it is safe to log, otherwise make one.
  const incoming = req.headers.get('x-correlation-id') ?? ''
  const correlationId = /^[\w.-]{1,128}$/.test(incoming) ? incoming : crypto.randomUUID()

  const headers = new Headers(req.headers)
  headers.set('x-correlation-id', correlationId)
  let response = NextResponse.next({ request: { headers } })

  const { pathname, search } = req.nextUrl
  const isUnder = (base: string) => pathname === base || pathname.startsWith(`${base}/`)

  if (isUnder('/dashboard') || isUnder('/staff')) {
    const token = await getToken({ req })
    if (!token) {
      const login = new URL('/login', req.url)
      login.searchParams.set('callbackUrl', pathname + search)
      response = NextResponse.redirect(login)
    } else if (isUnder('/staff') && token.role !== 'staff') {
      // Not the login page: a logged-in student would loop between the two.
      response = NextResponse.redirect(new URL('/forbidden', req.url))
    }
  }

  response.headers.set('x-correlation-id', correlationId)
  return response
}

// All pages and API routes, but not the files Next.js serves itself.
export const config = { matcher: ['/((?!_next/|favicon.ico).*)'] }
