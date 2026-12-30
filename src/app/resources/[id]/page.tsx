import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getResource, getResources } from '@/lib/api'
import { formatDate } from '@/lib/format'

// ISR: built ahead of time, then rebuilt at most once every 60 seconds.
export const revalidate = 60

export async function generateStaticParams() {
  try {
    const { data } = await getResources({ limit: 100 })
    return data.map((resource) => ({ id: String(resource.id) }))
  } catch {
    // The API is down during the build: render each page on its first visit instead.
    return []
  }
}

type Props = { params: Promise<{ id: string }> }

export default async function ResourcePage({ params }: Props) {
  const { id } = await params
  const resource = /^[1-9]\d*$/.test(id) ? await getResource(id) : null
  if (!resource) notFound()

  const { title, venue, startsAt, capacity, seatsLeft } = resource

  return (
    <article className="flex max-w-xl flex-col gap-4">
      <Link href="/resources" className="text-sm text-indigo-700 underline">
        Back to all events
      </Link>
      <h1 className="text-3xl font-bold">{title}</h1>
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 rounded-lg border border-slate-200 bg-white p-4">
        <dt className="font-medium">Venue</dt>
        <dd>{venue}</dd>
        <dt className="font-medium">Starts</dt>
        <dd>{formatDate(startsAt)}</dd>
        <dt className="font-medium">Availability</dt>
        <dd>{seatsLeft > 0 ? `${seatsLeft} of ${capacity} seats left` : 'Fully booked'}</dd>
      </dl>
      <Link
        href={`/dashboard?resourceId=${resource.id}`}
        className="self-start rounded-md bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700"
      >
        Reserve seats
      </Link>
    </article>
  )
}
