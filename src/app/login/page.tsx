import { Suspense } from 'react'
import LoginForm from '@/components/LoginForm'

export default function LoginPage() {
  return (
    <section className="mx-auto flex max-w-sm flex-col gap-4">
      <h1 className="text-2xl font-bold">Log in</h1>
      {/* Needed because LoginForm reads the query string. */}
      <Suspense fallback={<p>Loading…</p>}>
        <LoginForm />
      </Suspense>
    </section>
  )
}
