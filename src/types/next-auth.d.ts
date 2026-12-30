import type { Role } from '@/lib/types'

// Adds our own fields to the NextAuth types.
declare module 'next-auth' {
  // What the browser can see. No accessToken here.
  interface Session {
    user: { id: string; name: string; role: Role }
  }
  // What authorize() returns.
  interface User {
    id: string
    name: string
    role: Role
    accessToken: string
  }
}

declare module 'next-auth/jwt' {
  // What is stored inside the encrypted session cookie.
  interface JWT {
    id: string
    role: Role
    accessToken: string
  }
}
