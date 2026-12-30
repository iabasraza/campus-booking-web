'use client'

import { signOut, useSession } from 'next-auth/react'
import Link from 'next/link'

// The part of the navigation bar that depends on who is logged in.
export default function UserNav() {
  const { data: session, status } = useSession()

  if (status === 'loading') return null

  if (!session) {
    return (
      <li>
        <Link href="/login" className="hover:text-indigo-700">
          Log in
        </Link>
      </li>
    )
  }

  return (
    <>
      {session.user.role === 'staff' && (
        <li>
          <Link href="/staff" className="hover:text-indigo-700">
            Staff
          </Link>
        </li>
      )}
      <li className="text-slate-600">{session.user.name}</li>
      <li>
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: '/' })}
          className="cursor-pointer hover:text-indigo-700"
        >
          Log out
        </button>
      </li>
    </>
  )
}
