import Link from 'next/link'

export default function EventNotFound() {
  return (
    <section className="py-12 text-center">
      <h1 className="text-2xl font-bold">Event not found</h1>
      <p className="mt-2 text-slate-600">This event does not exist or has been removed.</p>
      <Link href="/resources" className="mt-4 inline-block text-indigo-700 underline">
        See all events
      </Link>
    </section>
  )
}
