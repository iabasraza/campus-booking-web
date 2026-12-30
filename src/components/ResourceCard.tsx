import Link from 'next/link'
import { formatDate } from '@/lib/format'
import type { Resource } from '@/lib/types'

export default function ResourceCard({ resource }: { resource: Resource }) {
  const { id, title, venue, startsAt, capacity, seatsLeft } = resource
  return (
    <article className="flex h-full flex-col gap-2 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="text-lg font-semibold">
        <Link href={`/resources/${id}`} className="hover:text-indigo-700 hover:underline">
          {title}
        </Link>
      </h2>
      <p className="text-sm text-slate-600">{venue}</p>
      <p className="text-sm text-slate-600">{formatDate(startsAt)}</p>
      <p className="mt-auto pt-2 text-sm font-medium">
        {seatsLeft > 0 ? (
          <span className="text-emerald-700">{`${seatsLeft} of ${capacity} seats left`}</span>
        ) : (
          <span className="rounded-full bg-red-100 px-3 py-1 text-red-800">Fully booked</span>
        )}
      </p>
    </article>
  )
}
