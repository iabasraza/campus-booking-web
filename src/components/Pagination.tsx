import Link from 'next/link'

type Props = { page: number; totalPages: number; q: string }

export default function Pagination({ page, totalPages, q }: Props) {
  if (totalPages <= 1) return null

  const href = (target: number) =>
    `/resources?${new URLSearchParams({ q, page: String(target) })}`
  const style = 'rounded-md border border-slate-300 bg-white px-3 py-2 hover:border-indigo-600'

  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-4 text-sm">
      {page > 1 && (
        <Link href={href(page - 1)} className={style}>
          Previous
        </Link>
      )}
      <span>{`Page ${page} of ${totalPages}`}</span>
      {page < totalPages && (
        <Link href={href(page + 1)} className={style}>
          Next
        </Link>
      )}
    </nav>
  )
}
