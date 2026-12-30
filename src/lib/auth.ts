// Server only: NextAuth settings.
import type { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { apiFetch } from './api'
import type { Role } from './types'

type LoginResponse = {
  accessToken: string
  user: { id: number; username: string; role: Role }
}

export const authOptions: NextAuthOptions = {
  session: { strategy: 'jwt', maxAge: 8 * 60 * 60 }, // same lifetime as the API token
  pages: { signIn: '/login' },
  providers: [
    CredentialsProvider({
      credentials: {
        username: { label: 'Username', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials, req) {
        const res = await apiFetch('/auth/login', {
          method: 'POST',
          body: JSON.stringify(credentials),
          correlationId: req.headers?.['x-correlation-id'],
        }).catch(() => null)

        // null means "wrong username or password"; an error means the API has a problem.
        if (res?.status === 401 || res?.status === 422) return null
        if (!res?.ok) throw new Error('ServiceUnavailable')

        const { accessToken, user }: LoginResponse = await res.json()
        return { id: String(user.id), name: user.username, role: user.role, accessToken }
      },
    }),
  ],
  callbacks: {
    // `user` is only set at login.
    jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = user.role
        token.accessToken = user.accessToken
      }
      return token
    },
    session({ session, token }) {
      session.user = { id: token.id, name: token.name ?? '', role: token.role }
      return session
    },
  },
}
