'use client'

import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import BookingForm from './BookingForm'
import BookingList from './BookingList'

export default function Dashboard() {
  const { data: session, status } = useSession()
  // Set by the "Reserve seats" link on an event page.
  const resourceId = useSearchParams().get('resourceId') ?? ''

  if (status === 'loading') return <p>Loading…</p>
  if (!session) {
    return (
      <p>
        Your session has ended.{' '}
        <Link href="/login" className="text-indigo-700 underline">
          Log in again
        </Link>
      </p>
    )
  }
  if (session.user.role === 'staff') {
    return (
      <p>
        Staff accounts do not make reservations.{' '}
        <Link href="/staff" className="text-indigo-700 underline">
          Manage reservations
        </Link>
      </p>
    )
  }

  return (
    <div className="grid items-start gap-6 md:grid-cols-2">
      <BookingList />
      <BookingForm key={resourceId} initialResourceId={resourceId} />
    </div>
  )
}
