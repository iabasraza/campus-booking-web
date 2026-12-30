import Pagination from '@/components/Pagination'
import ResourceCard from '@/components/ResourceCard'
import SearchBox from '@/components/SearchBox'
import { getResources } from '@/lib/api'

// SSR: rendered again on every request, so seat counts are always current.
export const dynamic = 'force-dynamic'

type Props = { searchParams: Promise<{ q?: string | string[]; page?: string | string[] }> }

export default async function ResourcesPage({ searchParams }: Props) {
  const params = await searchParams
  const q = typeof params.q === 'string' ? params.q.trim() : ''
  const requested = Number(params.page)
  const page = Number.isInteger(requested) && requested >= 1 ? requested : 1
  const { data, meta } = await getResources({ page, q })

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Events</h1>
      <SearchBox q={q} />
      {data.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 p-8 text-center text-slate-600">
          No events found. Try a different search.
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((resource) => (
            <li key={resource.id}>
              <ResourceCard resource={resource} />
            </li>
          ))}
        </ul>
      )}
      <Pagination page={meta.page} totalPages={meta.totalPages} q={q} />
    </div>
  )
}
