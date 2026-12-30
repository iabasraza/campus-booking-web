// A plain GET form: submitting it loads /resources?q=... without any JavaScript.
export default function SearchBox({ q }: { q: string }) {
  return (
    <form action="/resources" role="search" className="flex flex-wrap items-end gap-2">
      <div className="flex flex-col gap-1">
        <label htmlFor="q" className="text-sm font-medium">
          Search by title or venue
        </label>
        <input
          key={q}
          id="q"
          name="q"
          type="search"
          defaultValue={q}
          className="w-64 rounded-md border border-slate-300 bg-white px-3 py-2"
        />
      </div>
      <button
        type="submit"
        className="rounded-md bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700"
      >
        Search
      </button>
    </form>
  )
}
