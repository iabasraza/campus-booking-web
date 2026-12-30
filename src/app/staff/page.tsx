import { getServerSession } from 'next-auth'
import { getToken } from 'next-auth/jwt'
import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import type { NextRequest } from 'next/server'
import StatusButtons from '@/components/StatusButtons'
import { apiFetch } from '@/lib/api'
import { authOptions } from '@/lib/auth'
import { formatDate } from '@/lib/format'
import type { Booking } from '@/lib/types'

// SSR: private data, read again on every request.
export const dynamic = 'force-dynamic'

export default async function StaffPage() {
  // Checked here as well as in the middleware.
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login?callbackUrl=/staff')
  if (session.user.role !== 'staff') redirect('/forbidden')

  // The session has no API token, so read it from the encrypted cookie.
  const requestHeaders = await headers()
  const request = { headers: requestHeaders, cookies: await cookies() }
  const token = await getToken({ req: request as unknown as NextRequest })

  const res = await apiFetch('/bookings', {
    cache: 'no-store',
    token: token?.accessToken,
    correlationId: requestHeaders.get('x-correlation-id') ?? undefined,
  })
  // The API token has expired or the API no longer accepts it.
  if (res.status === 401) redirect('/login?callbackUrl=/staff')
  if (!res.ok) throw new Error(`API error ${res.status}`)
  const { data }: { data: Booking[] } = await res.json()

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">All reservations</h1>
      {data.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 p-8 text-center text-slate-600">
          There are no reservations yet.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {data.map((booking) => (
            <li
              key={booking.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-4"
            >
              <div>
                <p className="font-medium">{booking.resourceTitle}</p>
                <p className="text-sm text-slate-600">
                  {`${booking.username} · Seats: ${booking.seats} · ${booking.status} · ${formatDate(booking.createdAt)}`}
                </p>
              </div>
              <StatusButtons id={booking.id} status={booking.status} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
