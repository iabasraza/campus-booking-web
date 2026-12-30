import Link from 'next/link'

export default function ForbiddenPage() {
  return (
    <section className="py-12 text-center">
      <h1 className="text-2xl font-bold">Staff only</h1>
      <p className="mt-2 text-slate-600">Your account is not allowed to open that page.</p>
      <Link href="/dashboard" className="mt-4 inline-block text-indigo-700 underline">
        Go to my reservations
      </Link>
    </section>
  )
}
