'use client'

import { useBookings } from '@/hooks/use-bookings'
import { formatDate } from '@/lib/format'

export default function BookingList() {
  const { data, isPending, error, refetch } = useBookings()

  return (
    <section aria-labelledby="my-reservations" className="flex flex-col gap-3">
      <h2 id="my-reservations" className="text-lg font-semibold">
        My reservations
      </h2>
      {isPending && <p>Loading reservations…</p>}
      {error && (
        <div role="alert" className="rounded-md bg-red-50 p-3 text-red-800">
          <p>{error.message}</p>
          <button type="button" onClick={() => refetch()} className="cursor-pointer underline">
            Try again
          </button>
        </div>
      )}
      {data?.length === 0 && (
        <p className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-slate-600">
          You have no reservations yet.
        </p>
      )}
      <ul className="flex flex-col gap-2">
        {data?.map((booking) => (
          <li key={booking.id} className="rounded-lg border border-slate-200 bg-white p-3">
            <p className="font-medium">{booking.resourceTitle}</p>
            <p className="text-sm text-slate-600">
              {`Seats: ${booking.seats} · ${booking.id < 0 ? 'Saving…' : booking.status} · ${formatDate(booking.createdAt)}`}
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}
