import Link from 'next/link'

export default function HomePage() {
  return (
    <section className="flex flex-col items-start gap-4 py-8">
      <h1 className="text-3xl font-bold">Campus Resource Booking</h1>
      <p className="max-w-xl text-slate-600">
        Browse upcoming campus events, check how many seats are left and make a reservation.
        Staff can confirm, complete or cancel reservations.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link
          href="/resources"
          className="rounded-md bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700"
        >
          Browse events
        </Link>
        <Link
          href="/dashboard"
          className="rounded-md border border-slate-300 bg-white px-4 py-2 font-medium hover:border-indigo-600"
        >
          My reservations
        </Link>
      </div>
    </section>
  )
}
