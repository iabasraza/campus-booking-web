import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="py-12 text-center">
      <h1 className="text-2xl font-bold">Page not found</h1>
      <p className="mt-2 text-slate-600">There is nothing at this address.</p>
      <Link href="/" className="mt-4 inline-block text-indigo-700 underline">
        Go to the home page
      </Link>
    </section>
  )
}
