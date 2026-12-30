'use client'

import { signIn } from 'next-auth/react'
import { useSearchParams } from 'next/navigation'
import { useState } from 'react'

// Only paths on this site, so a link cannot send the user elsewhere after login.
function safePath(url: string | null) {
  if (!url || !/^\/(?!\/)/.test(url)) return '/dashboard'
  // The browser reads some other spellings (such as "/\") as another site.
  return new URL(url, window.location.origin).origin === window.location.origin ? url : '/dashboard'
}

export default function LoginForm() {
  const searchParams = useSearchParams()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    const form = new FormData(event.currentTarget)
    const result = await signIn('credentials', {
      redirect: false,
      username: form.get('username'),
      password: form.get('password'),
    })
    if (result?.ok && !result.error) {
      // A full page load, so every component sees the new session.
      window.location.assign(safePath(searchParams.get('callbackUrl')))
      return
    }
    setBusy(false)
    setError(
      result?.error === 'CredentialsSignin'
        ? 'Invalid username or password'
        : 'The booking service is not responding. Please try again.',
    )
  }

  const input = 'rounded-md border border-slate-300 bg-white px-3 py-2'

  // method="post" keeps the password out of the URL if submitted before JavaScript loads.
  return (
    <form method="post" onSubmit={handleSubmit} className="flex flex-col gap-3">
      <label htmlFor="username" className="text-sm font-medium">
        Username
      </label>
      <input id="username" name="username" autoComplete="username" required className={input} />
      <label htmlFor="password" className="text-sm font-medium">
        Password
      </label>
      <input
        id="password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        className={input}
      />
      {error && (
        <p role="alert" className="rounded-md bg-red-50 p-3 text-red-800">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={busy}
        className="rounded-md bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
      >
        {busy ? 'Logging in…' : 'Log in'}
      </button>
    </form>
  )
}
